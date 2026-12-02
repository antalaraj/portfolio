from rest_framework import serializers, views, viewsets
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from apps.core.permissions import IsSuperAdminUser
from apps.core.sanitizers import sanitize_rich_text, validate_safe_link
from .models import Testimonial

class TestimonialSerializer(serializers.ModelSerializer):
    class Meta:
        model = Testimonial
        fields = [
            'id', 'author_name', 'designation', 'company', 'quote',
            'avatar_url', 'is_approved', 'display_order',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate(self, attrs):
        for field in ['author_name', 'designation', 'company', 'quote']:
            if field in attrs and isinstance(attrs[field], str):
                attrs[field] = sanitize_rich_text(attrs[field])
        if 'avatar_url' in attrs:
            attrs['avatar_url'] = validate_safe_link(attrs['avatar_url'], 'avatar_url')
        return attrs

class PublicTestimonialView(views.APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        qs = Testimonial.objects.filter(is_approved=True).order_by('display_order')
        return Response({
            'success': True,
            'data': TestimonialSerializer(qs, many=True).data
        })

class AdminTestimonialViewSet(viewsets.ModelViewSet):
    permission_classes = [IsSuperAdminUser]
    pagination_class = None
    queryset = Testimonial.objects.all().order_by('display_order', '-created_at')
    serializer_class = TestimonialSerializer
