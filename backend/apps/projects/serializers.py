from rest_framework import serializers
from apps.core.sanitizers import sanitize_json_payload, sanitize_rich_text, validate_safe_link
from .models import TechTag, Project, ProjectGalleryImage

class TechTagSerializer(serializers.ModelSerializer):
    class Meta:
        model = TechTag
        fields = ['id', 'name', 'category']

class ProjectGalleryImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectGalleryImage
        fields = ['id', 'project', 'image_url', 'caption', 'display_order']

    def validate_image_url(self, value):
        return validate_safe_link(value, 'image_url')

    def validate_caption(self, value):
        return sanitize_rich_text(value)

class ProjectListSerializer(serializers.ModelSerializer):
    technologies = TechTagSerializer(many=True, read_only=True)
    technology_ids = serializers.PrimaryKeyRelatedField(
        queryset=TechTag.objects.all(),
        many=True,
        write_only=True,
        source='technologies',
        required=False
    )

    class Meta:
        model = Project
        fields = [
            'id', 'title', 'slug', 'short_description', 'thumbnail_url',
            'github_url', 'live_demo_url', 'technologies', 'technology_ids',
            'is_featured', 'case_study_data', 'display_order', 'status', 'published_at',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
        extra_kwargs = {
            'thumbnail_url': {'required': False, 'allow_blank': True},
            'case_study_data': {'required': False},
        }

class ProjectDetailSerializer(serializers.ModelSerializer):
    technologies = TechTagSerializer(many=True, read_only=True)
    technology_ids = serializers.PrimaryKeyRelatedField(
        queryset=TechTag.objects.all(),
        many=True,
        write_only=True,
        source='technologies',
        required=False
    )
    gallery_images = ProjectGalleryImageSerializer(many=True, read_only=True)

    class Meta:
        model = Project
        fields = [
            'id', 'title', 'slug', 'short_description', 'full_description',
            'thumbnail_url', 'github_url', 'live_demo_url', 'technologies',
            'technology_ids', 'gallery_images', 'is_featured', 'case_study_data',
            'display_order', 'status', 'published_at', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
        extra_kwargs = {
            'thumbnail_url': {'required': False, 'allow_blank': True},
            'full_description': {'required': False, 'allow_blank': True},
            'case_study_data': {'required': False},
        }

    def validate_title(self, value):
        return sanitize_rich_text(value)

    def validate_short_description(self, value):
        return sanitize_rich_text(value)

    def validate_full_description(self, value):
        return sanitize_rich_text(value)

    def validate_thumbnail_url(self, value):
        return validate_safe_link(value, 'thumbnail_url')

    def validate_github_url(self, value):
        return validate_safe_link(value, 'github_url')

    def validate_live_demo_url(self, value):
        return validate_safe_link(value, 'live_demo_url')

    def validate_case_study_data(self, value):
        if value is None:
            return {}
        if not isinstance(value, dict):
            raise serializers.ValidationError('case_study_data must be a JSON object.')
        return sanitize_json_payload(value)
