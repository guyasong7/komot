from rest_framework import serializers
from .models import School, Department, Programme, Qualification, AcademicLevel, ProgrammeQualification


class AcademicLevelSerializer(serializers.ModelSerializer):
    class Meta:
        model = AcademicLevel
        fields = ["id", "name", "order", "is_active"]


class QualificationSerializer(serializers.ModelSerializer):
    levels = AcademicLevelSerializer(many=True, read_only=True)

    class Meta:
        model = Qualification
        fields = ["id", "name", "short_name", "description", "is_active", "order", "levels"]


class QualificationMinimalSerializer(serializers.ModelSerializer):
    class Meta:
        model = Qualification
        fields = ["id", "name", "short_name"]


class ProgrammeSerializer(serializers.ModelSerializer):
    qualifications = serializers.SerializerMethodField()

    class Meta:
        model = Programme
        fields = ["id", "name", "short_name", "description", "is_active", "department_id", "school_id", "qualifications"]

    def get_qualifications(self, obj):
        qs = Qualification.objects.filter(
            programme_qualifications__programme=obj, is_active=True
        )
        return QualificationMinimalSerializer(qs, many=True).data


class ProgrammeMinimalSerializer(serializers.ModelSerializer):
    class Meta:
        model = Programme
        fields = ["id", "name", "short_name"]


class DepartmentSerializer(serializers.ModelSerializer):
    programmes = ProgrammeMinimalSerializer(many=True, read_only=True)

    class Meta:
        model = Department
        fields = ["id", "name", "short_name", "description", "is_active", "school_id", "programmes"]


class DepartmentMinimalSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = ["id", "name", "short_name"]


class SchoolSerializer(serializers.ModelSerializer):
    departments = DepartmentMinimalSerializer(many=True, read_only=True)

    class Meta:
        model = School
        fields = ["id", "name", "short_name", "description", "is_active", "order", "departments"]


class SchoolMinimalSerializer(serializers.ModelSerializer):
    class Meta:
        model = School
        fields = ["id", "name", "short_name"]
