from rest_framework import serializers, views, status
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from apps.core.permissions import IsSuperAdminUser
from apps.core.sanitizers import sanitize_json_payload, sanitize_rich_text
from .models import SiteSetting

class PublicSiteSettingSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSetting
        fields = [
            'site_title', 'primary_email', 'maintenance_mode',
            'resume_download_enabled', 'ui_content'
        ]

class AdminSiteSettingSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSetting
        fields = [
            'id', 'site_title', 'primary_email', 'maintenance_mode',
            'analytics_enabled', 'resume_download_enabled',
            'revalidation_webhook_url', 'revalidation_secret',
            'ui_content', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate_site_title(self, value):
        return sanitize_rich_text(value)

    def validate_ui_content(self, value):
        if value is None:
            return {}
        if not isinstance(value, dict):
            raise serializers.ValidationError('ui_content must be a JSON object.')
        return sanitize_json_payload(value)

class PublicSiteSettingView(views.APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        setting = SiteSetting.objects.first()
        if not setting:
            setting = SiteSetting.objects.create()
        return Response({
            'success': True,
            'data': PublicSiteSettingSerializer(setting).data
        })

class AdminSiteSettingView(views.APIView):
    permission_classes = [IsSuperAdminUser]

    def get(self, request):
        setting = SiteSetting.objects.first()
        if not setting:
            setting = SiteSetting.objects.create()
        return Response({
            'success': True,
            'data': AdminSiteSettingSerializer(setting).data
        })

    def patch(self, request):
        setting = SiteSetting.objects.first()
        if not setting:
            setting = SiteSetting.objects.create()
        serializer = AdminSiteSettingSerializer(setting, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({
            'success': True,
            'message': 'Settings updated successfully.',
            'data': serializer.data
        })
