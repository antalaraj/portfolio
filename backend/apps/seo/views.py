from rest_framework import serializers, views, viewsets, status
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from apps.core.permissions import IsSuperAdminUser
from apps.core.sanitizers import sanitize_rich_text, validate_safe_link
from .models import SEOMetadata

class SEOMetadataSerializer(serializers.ModelSerializer):
    class Meta:
        model = SEOMetadata
        fields = [
            'id', 'page_identifier', 'title', 'meta_description',
            'keywords', 'canonical_url', 'og_title', 'og_description',
            'og_image_url', 'robots_directive', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate(self, attrs):
        for field in [
            'page_identifier', 'title', 'meta_description', 'keywords',
            'og_title', 'og_description', 'robots_directive'
        ]:
            if field in attrs and isinstance(attrs[field], str):
                attrs[field] = sanitize_rich_text(attrs[field])
        for url_field in ['canonical_url', 'og_image_url']:
            if url_field in attrs:
                attrs[url_field] = validate_safe_link(attrs[url_field], url_field)
        return attrs

class PublicSEOView(views.APIView):
    permission_classes = [AllowAny]

    def get(self, request, page_identifier='global'):
        seo = SEOMetadata.objects.filter(page_identifier=page_identifier).first()
        if not seo and page_identifier != 'global':
            seo = SEOMetadata.objects.filter(page_identifier='global').first()
        if not seo:
            if page_identifier == 'global':
                seo = SEOMetadata.objects.create(
                    page_identifier='global',
                    title="Raj Antala | AI Engineer & Data Scientist",
                    meta_description="Personal portfolio of Raj Antala — AI Engineer, Machine Learning Specialist, and Generative AI Developer."
                )
            else:
                return Response({
                    'success': True,
                    'data': {
                        'page_identifier': page_identifier,
                        'title': "Raj Antala | AI Engineer & Data Scientist",
                        'meta_description': "Personal portfolio of Raj Antala — AI Engineer, Machine Learning Specialist, and Generative AI Developer.",
                    }
                })
        return Response({
            'success': True,
            'data': SEOMetadataSerializer(seo).data
        })

class AdminSEOMetadataViewSet(viewsets.ModelViewSet):
    permission_classes = [IsSuperAdminUser]
    pagination_class = None
    queryset = SEOMetadata.objects.all().order_by('page_identifier')
    serializer_class = SEOMetadataSerializer
