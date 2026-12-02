import os
import uuid
from django.conf import settings
from django.core.files.storage import default_storage
from rest_framework import serializers, views, viewsets, status
from rest_framework.response import Response
from apps.core.permissions import IsSuperAdminUser
from .models import MediaAsset

class MediaAssetSerializer(serializers.ModelSerializer):
    class Meta:
        model = MediaAsset
        fields = [
            'id', 'title', 'file_url', 'public_id', 'file_type',
            'file_size_bytes', 'width', 'height', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

class AdminMediaUploadView(views.APIView):
    permission_classes = [IsSuperAdminUser]
    ALLOWED_IMAGE_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif'}
    ALLOWED_DOC_EXTENSIONS = {'.pdf'}
    ALLOWED_IMAGE_MIMES = {'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'}
    ALLOWED_DOC_MIMES = {'application/pdf'}

    def post(self, request):
        uploaded_file = request.FILES.get('file')
        if not uploaded_file:
            return Response({
                'success': False,
                'error': {
                    'code': 'NO_FILE',
                    'message': 'No file was provided in the request.'
                }
            }, status=status.HTTP_400_BAD_REQUEST)

        # Check file size (limit: 25MB for high-resolution photos)
        if uploaded_file.size > 25 * 1024 * 1024:
            return Response({
                'success': False,
                'error': {
                    'code': 'FILE_TOO_LARGE',
                    'message': 'File size exceeds 25MB limit.'
                }
            }, status=status.HTTP_400_BAD_REQUEST)

        title = request.data.get('title') or getattr(uploaded_file, 'name', 'Uploaded File')
        ext = os.path.splitext(getattr(uploaded_file, 'name', ''))[1].lower()
        content_type = (getattr(uploaded_file, 'content_type', '') or '').lower().split(';')[0].strip()

        is_image = ext in self.ALLOWED_IMAGE_EXTENSIONS and (not content_type or content_type in self.ALLOWED_IMAGE_MIMES)
        is_doc = ext in self.ALLOWED_DOC_EXTENSIONS and (not content_type or content_type in self.ALLOWED_DOC_MIMES)
        if not (is_image or is_doc):
            return Response({
                'success': False,
                'error': {
                    'code': 'INVALID_FILE_TYPE',
                    'message': 'Only JPG, PNG, WebP, GIF, AVIF images and PDF documents are allowed.'
                }
            }, status=status.HTTP_400_BAD_REQUEST)

        file_type = 'image' if is_image else 'document'

        file_url = None
        public_id = ''
        width, height = None, None

        # Check if Cloudinary is configured
        if getattr(settings, 'CLOUDINARY_CLOUD_NAME', None) and getattr(settings, 'CLOUDINARY_API_KEY', None):
            try:
                import cloudinary.uploader

                upload_kwargs = {
                    'folder': 'raj_portfolio',
                    'resource_type': 'image' if is_image else 'raw',
                    'access_mode': 'public',
                }
                if is_image:
                    upload_kwargs.update({
                        'quality': 'auto:best',
                    })

                upload_result = cloudinary.uploader.upload(
                    uploaded_file,
                    **upload_kwargs,
                )
                raw_url = upload_result.get('secure_url', upload_result.get('url'))

                if is_image and '/upload/' in raw_url:
                    file_url = raw_url.replace('/upload/', '/upload/q_auto:best,f_auto/')
                else:
                    file_url = raw_url

                public_id = upload_result.get('public_id', '')
                width = upload_result.get('width')
                height = upload_result.get('height')
            except Exception:
                # If Cloudinary fails in debug/local mode, fallback to local storage; otherwise fail cleanly
                if not getattr(settings, 'DEBUG', False):
                    return Response({
                        'success': False,
                        'error': {
                            'code': 'UPLOAD_FAILED',
                            'message': 'Cloud media upload failed. Please retry.'
                        }
                    }, status=status.HTTP_502_BAD_GATEWAY)
                unique_name = f"{uuid.uuid4().hex}{ext}"
                saved_path = default_storage.save(f"uploads/{unique_name}", uploaded_file)
                file_url = f"{settings.MEDIA_URL.rstrip('/')}/{saved_path.lstrip('/')}"
                public_id = saved_path
                width, height = None, None
        else:
            # Local media storage for offline / development
            unique_name = f"{uuid.uuid4().hex}{ext}"
            saved_path = default_storage.save(f"uploads/{unique_name}", uploaded_file)
            file_url = f"{settings.MEDIA_URL.rstrip('/')}/{saved_path.lstrip('/')}"
            public_id = saved_path
            width, height = None, None

        try:
            media_asset = MediaAsset.objects.create(
                title=title[:200],
                file_url=file_url,
                public_id=public_id,
                file_type=file_type,
                file_size_bytes=getattr(uploaded_file, 'size', 0),
                width=width,
                height=height
            )
        except Exception as e:
            return Response({
                'success': False,
                'error': {
                    'code': 'ASSET_CREATION_FAILED',
                    'message': f'Failed to record media asset: {str(e)}'
                }
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        return Response({
            'success': True,
            'message': 'File uploaded successfully.',
            'data': MediaAssetSerializer(media_asset).data
        }, status=status.HTTP_201_CREATED)

class AdminMediaAssetViewSet(viewsets.ModelViewSet):
    permission_classes = [IsSuperAdminUser]
    pagination_class = None
    queryset = MediaAsset.objects.all().order_by('-created_at')
    serializer_class = MediaAssetSerializer

    def destroy(self, request, *args, **kwargs):
        asset = self.get_object()
        # Clean up Cloudinary asset if configured
        if getattr(settings, 'CLOUDINARY_CLOUD_NAME', None) and asset.public_id and not asset.public_id.startswith('uploads/'):
            try:
                import cloudinary.uploader
                # Documents were uploaded as resource_type='raw'; images as 'image'.
                res_type = 'raw' if asset.file_type == 'document' else 'image'
                cloudinary.uploader.destroy(asset.public_id, resource_type=res_type)
            except Exception:
                pass
        elif asset.public_id and asset.public_id.startswith('uploads/'):
            try:
                if default_storage.exists(asset.public_id):
                    default_storage.delete(asset.public_id)
            except Exception:
                pass
        return super().destroy(request, *args, **kwargs)

