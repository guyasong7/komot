from rest_framework import serializers
from .models import AcademicYear, Semester, Course


class AcademicYearSerializer(serializers.ModelSerializer):
    class Meta:
        model = AcademicYear
        fields = ["id", "name", "is_current"]


class SemesterSerializer(serializers.ModelSerializer):
    class Meta:
        model = Semester
        fields = ["id", "name", "short_name", "order"]


class CourseSerializer(serializers.ModelSerializer):
    school_name = serializers.CharField(source="school.name", read_only=True)
    department_name = serializers.CharField(source="department.name", read_only=True, default=None)
    programme_name = serializers.CharField(source="programme.name", read_only=True, default=None)

    class Meta:
        model = Course
        fields = [
            "id", "code", "title", "description", "credit_hours", "is_active",
            "school_id", "school_name",
            "department_id", "department_name",
            "programme_id", "programme_name",
            "qualification_id", "academic_level_id",
        ]


class CourseMinimalSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = ["id", "code", "title"]
