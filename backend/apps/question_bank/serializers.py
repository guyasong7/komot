from rest_framework import serializers
from .models import QuestionPaper, ExaminationType, PaperReport


class ExaminationTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = ExaminationType
        fields = ["id", "name", "description", "is_active"]


class QuestionPaperSerializer(serializers.ModelSerializer):
    school_name = serializers.CharField(source="school.name", read_only=True, default=None)
    department_name = serializers.CharField(source="department.name", read_only=True, default=None)
    programme_name = serializers.CharField(source="programme.name", read_only=True, default=None)
    qualification_name = serializers.CharField(source="qualification.name", read_only=True, default=None)
    academic_level_name = serializers.CharField(source="academic_level.name", read_only=True, default=None)
    course_title = serializers.CharField(source="course.title", read_only=True, default=None)
    course_code = serializers.CharField(source="course.code", read_only=True, default=None)
    academic_year_name = serializers.CharField(source="academic_year.name", read_only=True, default=None)
    semester_name = serializers.CharField(source="semester.name", read_only=True, default=None)
    exam_type_name = serializers.CharField(source="exam_type.name", read_only=True, default=None)
    file_size_kb = serializers.SerializerMethodField()
    submitted_by_matricule = serializers.CharField(source="submitted_by.matricule", read_only=True, default=None)

    class Meta:
        model = QuestionPaper
        fields = [
            "id",
            "school_id", "school_name",
            "department_id", "department_name",
            "programme_id", "programme_name",
            "qualification_id", "qualification_name",
            "academic_level_id", "academic_level_name",
            "course_id", "course_title", "course_code",
            "academic_year_id", "academic_year_name",
            "semester_id", "semester_name",
            "exam_type_id", "exam_type_name",
            "file_name", "file_size", "file_size_kb", "mime_type",
            "status", "download_count",
            "submitted_by_matricule",
            "created_at", "approved_at",
        ]
        read_only_fields = ["status", "download_count", "created_at", "approved_at"]

    def get_file_size_kb(self, obj):
        return round(obj.file_size / 1024, 1) if obj.file_size else 0


class QuestionPaperAdminSerializer(QuestionPaperSerializer):
    """Extended serializer for admins — includes rejection reason and notes."""

    class Meta(QuestionPaperSerializer.Meta):
        fields = QuestionPaperSerializer.Meta.fields + [
            "rejection_reason", "admin_notes", "sha256",
        ]


class PaperReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = PaperReport
        fields = ["id", "paper_id", "reason", "details", "resolved", "created_at"]
        read_only_fields = ["resolved", "created_at"]
