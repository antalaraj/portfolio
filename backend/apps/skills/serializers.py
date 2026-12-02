from rest_framework import serializers
from apps.core.sanitizers import sanitize_rich_text
from .models import SkillCategory, Skill

class SkillSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = Skill
        fields = [
            'id', 'category', 'category_name', 'name', 'proficiency',
            'icon_name', 'display_order', 'is_visible', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate_name(self, value):
        return sanitize_rich_text(value)

    def validate_proficiency(self, value):
        if value < 1 or value > 100:
            raise serializers.ValidationError('Proficiency must be between 1 and 100.')
        return value

class SkillCategorySerializer(serializers.ModelSerializer):
    skills = SkillSerializer(many=True, read_only=True)
    slug = serializers.SlugField(required=False, allow_blank=True)
    skills_count = serializers.IntegerField(source='skills.count', read_only=True)

    class Meta:
        model = SkillCategory
        fields = ['id', 'name', 'slug', 'role_label', 'description', 'display_order', 'skills', 'skills_count']

    def validate_name(self, value):
        return sanitize_rich_text(value)

    def validate_role_label(self, value):
        return sanitize_rich_text(value)

    def validate_description(self, value):
        return sanitize_rich_text(value)
