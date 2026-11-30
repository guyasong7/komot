from rest_framework import serializers
from .models import ReferenceMaterial, ReferenceProject, ResourceCategory


class ResourceCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ResourceCategory
        fields = ["id", "name", "slug", "description"]


class ReferenceMaterialSerializer(serializers.ModelSerializer):
    school_name = serializers.CharField(source="school.name", read_only=True, default=None)
    department_name = serializers.CharField(source="department.name", read_only=True, default=None)
    course_title = serializers.CharField(source="course.title", read_only=True, default=None)
    course_code = serializers.CharField(source="course.code", read_only=True, default=None)
    academic_year_name = serializers.CharField(source="academic_year.name", read_only=True, default=None)
    category_name = serializers.CharField(source="category.name", read_only=True, default=None)
    file_size_kb = serializers.SerializerMethodField()

    class Meta:
        model = ReferenceMaterial
        fields = [
            "id", "title", "description", "author", "publisher", "edition", "isbn",
            "school_id", "school_name", "department_id", "department_name",
            "course_id", "course_title", "course_code",
            "academic_year_id", "academic_year_name",
            "category_id", "category_name",
            "file_name", "file_size", "file_size_kb", "mime_type",
            "status", "download_count", "created_at",
        ]
        read_only_fields = ["download_count", "created_at"]

    def get_file_size_kb(self, obj):
        return round(obj.file_size / 1024, 1) if obj.file_size else 0


class ReferenceProjectSerializer(serializers.ModelSerializer):
    school_name = serializers.CharField(source="school.name", read_only=True, default=None)
    department_name = serializers.CharField(source="department.name", read_only=True, default=None)
    course_title = serializers.CharField(source="course.title", read_only=True, default=None)
    academic_year_name = serializers.CharField(source="academic_year.name", read_only=True, default=None)
    file_size_kb = serializers.SerializerMethodField()

    class Meta:
        model = ReferenceProject
        fields = [
            "id", "title", "description", "student_name", "graduation_year", "supervisor",
            "school_id", "school_name", "department_id", "department_name",
            "course_id", "course_title",
            "academic_year_id", "academic_year_name",
            "file_name", "file_size", "file_size_kb", "mime_type",
            "status", "download_count", "created_at",
        ]
        read_only_fields = ["download_count", "created_at"]

    def get_file_size_kb(self, obj):
        return round(obj.file_size / 1024, 1) if obj.file_size else 0
