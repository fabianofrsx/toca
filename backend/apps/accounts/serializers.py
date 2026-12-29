from django.contrib.auth import authenticate
from rest_framework import serializers
from apps.accounts.models import User
from apps.permissions.models import Membership


class MembershipSummarySerializer(serializers.ModelSerializer):
    municipality_id = serializers.UUIDField(source="municipality.id", read_only=True)
    municipality_name = serializers.CharField(source="municipality.name", read_only=True)
    municipality_slug = serializers.CharField(source="municipality.slug", read_only=True)
    role_code = serializers.CharField(source="role.code", read_only=True)
    role_name = serializers.CharField(source="role.name", read_only=True)

    class Meta:
        model = Membership
        fields = [
            "id",
            "municipality_id",
            "municipality_name",
            "municipality_slug",
            "role_code",
            "role_name",
            "department",
            "allowed_modules",
            "active",
        ]


class UserProfileSerializer(serializers.ModelSerializer):
    memberships = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["id", "email", "name", "phone", "is_frsx_master", "created_at", "memberships"]
        read_only_fields = ["id", "email", "is_frsx_master", "created_at", "memberships"]

    def get_memberships(self, obj):
        qs = obj.memberships.select_related("municipality", "role").filter(active=True)
        return MembershipSummarySerializer(qs, many=True).data


class CitizenRegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ["name", "email", "password", "phone"]

    def validate_email(self, value: str) -> str:
        normalized = value.strip().lower()
        if User.objects.filter(email=normalized).exists():
            raise serializers.ValidationError("Já existe uma conta cadastrada com este e-mail.")
        return normalized

    def create(self, validated_data):
        return User.objects.create_user(
            email=validated_data["email"],
            password=validated_data["password"],
            name=validated_data["name"],
            phone=validated_data.get("phone", ""),
        )


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs["email"].strip().lower()
        user = authenticate(email=email, password=attrs["password"])
        if not user or not user.is_active:
            raise serializers.ValidationError("E-mail ou senha inválidos.")
        attrs["user"] = user
        return attrs
