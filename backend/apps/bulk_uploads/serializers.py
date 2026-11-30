from rest_framework import serializers
from .models import BulkUploadBatch, BulkUploadItem


class BulkUploadItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = BulkUploadItem
        fields = [
            "id", "file_name", "school_name", "department_name", "programme_name",
            "qualification_name", "level_name", "course_code", "course_title",
            "academic_year", "semester", "exam_type",
            "status", "error_message", "metadata_errors",
        ]


class BulkUploadBatchSerializer(serializers.ModelSerializer):
    items = BulkUploadItemSerializer(many=True, read_only=True)
    uploaded_by_matricule = serializers.CharField(source="uploaded_by.matricule", read_only=True, default=None)
    progress_pct = serializers.SerializerMethodField()

    class Meta:
        model = BulkUploadBatch
        fields = [
            "id", "label", "uploaded_by_matricule",
            "total_files", "processed_count", "approved_count", "failed_count",
            "status", "metadata_file_name", "errors",
            "progress_pct", "items", "created_at", "updated_at",
        ]

    def get_progress_pct(self, obj):
        if not obj.total_files:
            return 0
        return round(obj.processed_count / obj.total_files * 100)
