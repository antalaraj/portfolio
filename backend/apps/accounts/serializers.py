from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from .models import User

class UserSerializer(serializers.ModelSerializer):
    role = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'is_staff', 'is_superuser', 'role']
        read_only_fields = ['id', 'is_staff', 'is_superuser', 'role']

    def get_role(self, obj):
        if obj.is_superuser:
            return 'superadmin'
        if obj.is_staff:
            return 'admin'
        return 'viewer'

class LoginSerializer(serializers.Serializer):
    username = serializers.CharField(required=True)
    password = serializers.CharField(required=True, write_only=True)

    def validate(self, attrs):
        identifier = (attrs.get('username') or '').strip()
        password = attrs.get('password')

        if identifier and password:
            lookup_username = identifier
            if '@' in identifier:
                matched = User.objects.filter(email__iexact=identifier).first()
                if matched:
                    lookup_username = matched.username
            user = authenticate(username=lookup_username, password=password)
            if not user:
                raise serializers.ValidationError('Invalid username or password.')
            if not user.is_active:
                raise serializers.ValidationError('User account is disabled.')
            if not (user.is_staff or user.is_superuser):
                raise serializers.ValidationError('Administrator role privileges are required.')
            attrs['user'] = user
            return attrs
        raise serializers.ValidationError('Both username and password are required.')

class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(required=False, allow_blank=True, write_only=True)
    new_password = serializers.CharField(required=True, write_only=True, min_length=8)
    confirm_password = serializers.CharField(required=True, write_only=True)

    def validate_new_password(self, value):
        request = self.context.get('request')
        user = request.user if request else None
        try:
            validate_password(value, user)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(list(exc.messages))
        return value

    def validate(self, attrs):
        new_password = attrs.get('new_password')
        confirm_password = attrs.get('confirm_password')
        current_password = attrs.get('current_password')
        request = self.context.get('request')
        user = request.user if request else None

        if not user or not user.is_authenticated or not user.is_active or not (user.is_superuser or user.is_staff):
            raise serializers.ValidationError('Administrator authentication is required to reset password.')

        if new_password != confirm_password:
            raise serializers.ValidationError({'confirm_password': 'New password and confirm password do not match.'})

        # If current_password is provided, verify it.
        # Only active superusers may reset directly if current_password is omitted.
        if current_password:
            if not user.check_password(current_password):
                raise serializers.ValidationError({'current_password': 'Current password is incorrect.'})
        elif not user.is_superuser:
            raise serializers.ValidationError({'current_password': 'Current password is required.'})

        return attrs
