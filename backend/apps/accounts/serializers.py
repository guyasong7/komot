"""
Serializers for KOMOT accounts — registration, login, profile.
"""
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import StudentProfile, ValidMatricule

User = get_user_model()


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """JWT login using matricule + password."""

    username_field = "matricule"

    def validate(self, attrs):
        # Normalize matricule before lookup
        attrs["matricule"] = attrs.get("matricule", "").strip().upper()
        data = super().validate(attrs)
        data["user"] = UserMeSerializer(self.user).data
        return data


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])
    confirm_password = serializers.CharField(write_only=True)

    # Academic profile fields (optional at registration, enforced in profile update)
    school_id = serializers.UUIDField(write_only=True, required=False, allow_null=True)
    department_id = serializers.UUIDField(write_only=True, required=False, allow_null=True)
    programme_id = serializers.UUIDField(write_only=True, required=False, allow_null=True)
    qualification_id = serializers.UUIDField(write_only=True, required=False, allow_null=True)
    academic_level_id = serializers.UUIDField(write_only=True, required=False, allow_null=True)

    class Meta:
        model = User
        fields = [
            "matricule",
            "first_name",
            "last_name",
            "email",
            "password",
            "confirm_password",
            "school_id",
            "department_id",
            "programme_id",
            "qualification_id",
            "academic_level_id",
        ]

    def validate_matricule(self, value):
        return value.strip().upper()

    def validate(self, attrs):
        if attrs["password"] != attrs.pop("confirm_password"):
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        return attrs

    def create(self, validated_data):
        # Pull out profile fields
        school_id = validated_data.pop("school_id", None)
        department_id = validated_data.pop("department_id", None)
        programme_id = validated_data.pop("programme_id", None)
        qualification_id = validated_data.pop("qualification_id", None)
        academic_level_id = validated_data.pop("academic_level_id", None)

        # Check if the matricule is in the validated list (soft check — warns if not found)
        matricule = validated_data["matricule"]
        is_verified = ValidMatricule.objects.filter(matricule=matricule).exists()

        user = User.objects.create_user(**validated_data)
        user.is_verified = is_verified
        user.save(update_fields=["is_verified"])

        StudentProfile.objects.create(
            user=user,
            school_id=school_id,
            department_id=department_id,
            programme_id=programme_id,
            qualification_id=qualification_id,
            academic_level_id=academic_level_id,
        )
        return user


class StudentProfileSerializer(serializers.ModelSerializer):
    school_name = serializers.CharField(source="school.name", read_only=True, default=None)
    department_name = serializers.CharField(source="department.name", read_only=True, default=None)
    programme_name = serializers.CharField(source="programme.name", read_only=True, default=None)
    qualification_name = serializers.CharField(source="qualification.name", read_only=True, default=None)
    academic_level_name = serializers.CharField(source="academic_level.name", read_only=True, default=None)

    class Meta:
        model = StudentProfile
        fields = [
            "school_id",
            "school_name",
            "department_id",
            "department_name",
            "programme_id",
            "programme_name",
            "qualification_id",
            "qualification_name",
            "academic_level_id",
            "academic_level_name",
            "bio",
            "avatar",
            "updated_at",
        ]


class UserMeSerializer(serializers.ModelSerializer):
    profile = StudentProfileSerializer(read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "matricule",
            "first_name",
            "last_name",
            "email",
            "role",
            "is_verified",
            "date_joined",
            "profile",
        ]
        read_only_fields = ["id", "matricule", "role", "is_verified", "date_joined"]


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, validators=[validate_password])
    confirm_new_password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        if attrs["new_password"] != attrs["confirm_new_password"]:
            raise serializers.ValidationError({"confirm_new_password": "Passwords do not match."})
        return attrs
