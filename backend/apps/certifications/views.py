from rest_framework import serializers, views, viewsets
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from apps.core.permissions import IsSuperAdminUser
from apps.core.sanitizers import sanitize_rich_text, validate_safe_link
from apps.core.models import PublishableStatus
from .models import Certification

class CertificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Certification
        fields = [
            'id', 'title', 'issuer', 'issue_date', 'credential_url',
            'certificate_image_url', 'display_order', 'status',
            'published_at', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate(self, attrs):
        for field in ['title', 'issuer']:
            if field in attrs and isinstance(attrs[field], str):
                attrs[field] = sanitize_rich_text(attrs[field])
        for url_field in ['credential_url', 'certificate_image_url']:
            if url_field in attrs:
                attrs[url_field] = validate_safe_link(attrs[url_field], url_field)
        return attrs

class PublicCertificationView(views.APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        qs = Certification.objects.filter(status=PublishableStatus.PUBLISHED).order_by('display_order', '-issue_date')
        return Response({
            'success': True,
            'data': CertificationSerializer(qs, many=True).data
        })

class AdminCertificationViewSet(viewsets.ModelViewSet):
    permission_classes = [IsSuperAdminUser]
    pagination_class = None
    queryset = Certification.objects.all().order_by('display_order', '-issue_date')
    serializer_class = CertificationSerializer
