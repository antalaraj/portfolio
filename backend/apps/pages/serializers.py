from rest_framework import serializers
from apps.core.sanitizers import sanitize_json_payload, sanitize_rich_text
from apps.core.models import PublishableStatus
from .models import Page, PageSection

class PageSectionSerializer(serializers.ModelSerializer):
    page = serializers.PrimaryKeyRelatedField(queryset=Page.objects.all(), required=False)
    page_slug = serializers.CharField(write_only=True, required=False, default='home')

    class Meta:
        model = PageSection
        fields = [
            'id', 'page', 'page_slug', 'section_type', 'title', 'subtitle',
            'display_order', 'is_active', 'config_data', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate_title(self, value):
        return sanitize_rich_text(value)

    def validate_subtitle(self, value):
        return sanitize_rich_text(value)

    def validate_config_data(self, value):
        if value is None:
            return {}
        if not isinstance(value, dict):
            raise serializers.ValidationError('config_data must be a JSON object.')
        return sanitize_json_payload(value)

    def create(self, validated_data):
        page_slug = validated_data.pop('page_slug', 'home')
        if 'page' not in validated_data or validated_data['page'] is None:
            page = Page.objects.filter(slug=page_slug).first()
            if not page:
                page = Page.objects.create(
                    title=page_slug.capitalize(),
                    slug=page_slug,
                    status=PublishableStatus.PUBLISHED,
                )
            validated_data['page'] = page
        return super().create(validated_data)

class PageSerializer(serializers.ModelSerializer):
    sections = PageSectionSerializer(many=True, read_only=True)

    class Meta:
        model = Page
        fields = [
            'id', 'title', 'slug', 'description', 'status', 'published_at',
            'display_order', 'sections', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

class PublicPageSectionSerializer(serializers.ModelSerializer):
    class Meta:
        model = PageSection
        fields = [
            'id', 'section_type', 'title', 'subtitle', 'display_order', 'config_data'
        ]

class PublicPageSerializer(serializers.ModelSerializer):
    sections = serializers.SerializerMethodField()

    class Meta:
        model = Page
        fields = ['id', 'title', 'slug', 'description', 'sections']

    def get_sections(self, obj):
        active_sections = obj.sections.filter(is_active=True).order_by('display_order')
        return PublicPageSectionSerializer(active_sections, many=True).data
