from rest_framework import serializers
from apps.core.sanitizers import sanitize_rich_text, validate_safe_link
from .models import Profile

class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profile
        fields = [
            'id', 'full_name', 'headline', 'bio', 'email', 'phone',
            'location', 'github_url', 'linkedin_url', 'twitter_url',
            'availability_status', 'avatar_url', 'resume_file_url',
            'experience_badge_title', 'experience_badge_subtitle', 'show_experience_badge',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate(self, attrs):
        for text_field in [
            'full_name', 'headline', 'bio', 'location',
            'availability_status', 'experience_badge_title', 'experience_badge_subtitle'
        ]:
            if text_field in attrs and isinstance(attrs[text_field], str):
                attrs[text_field] = sanitize_rich_text(attrs[text_field])
        for url_field in ['github_url', 'linkedin_url', 'twitter_url', 'avatar_url', 'resume_file_url']:
            if url_field in attrs:
                attrs[url_field] = validate_safe_link(attrs[url_field], url_field)
        return attrs
