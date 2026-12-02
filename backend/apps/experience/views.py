from rest_framework import serializers, views, viewsets
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from apps.core.permissions import IsSuperAdminUser
from apps.core.sanitizers import sanitize_json_payload, sanitize_rich_text
from apps.core.models import PublishableStatus
from .models import Experience

class ExperienceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Experience
        fields = [
            'id', 'company', 'job_title', 'employment_type', 'location',
            'start_date', 'end_date', 'is_current', 'description',
            'responsibilities', 'display_order', 'status', 'published_at',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate(self, attrs):
        is_current = attrs.get('is_current', getattr(self.instance, 'is_current', False))
        start_date = attrs.get('start_date', getattr(self.instance, 'start_date', None))
        end_date = attrs.get('end_date', getattr(self.instance, 'end_date', None))
        if is_current:
            attrs['end_date'] = None
        elif start_date and end_date and end_date < start_date:
            raise serializers.ValidationError({'end_date': 'End date cannot be earlier than start date.'})
        for field in ['company', 'job_title', 'location', 'description']:
            if field in attrs and isinstance(attrs[field], str):
                attrs[field] = sanitize_rich_text(attrs[field])
        if 'responsibilities' in attrs and attrs['responsibilities'] is not None:
            attrs['responsibilities'] = sanitize_json_payload(attrs['responsibilities'])
        return attrs

class PublicExperienceView(views.APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        qs = Experience.objects.filter(status=PublishableStatus.PUBLISHED).order_by('display_order', '-start_date')
        return Response({
            'success': True,
            'data': ExperienceSerializer(qs, many=True).data
        })

class AdminExperienceViewSet(viewsets.ModelViewSet):
    permission_classes = [IsSuperAdminUser]
    pagination_class = None
    queryset = Experience.objects.all().order_by('display_order', '-start_date')
    serializer_class = ExperienceSerializer
