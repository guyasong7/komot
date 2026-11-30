from django.contrib import admin
from .models import QuestionPaper, ExaminationType, PaperReport


@admin.register(ExaminationType)
class ExaminationTypeAdmin(admin.ModelAdmin):
    list_display = ["name", "is_active"]


@admin.register(QuestionPaper)
class QuestionPaperAdmin(admin.ModelAdmin):
    list_display = ["__str__", "school", "status", "submitted_by", "download_count", "created_at"]
    list_filter = ["status", "school", "exam_type"]
    search_fields = ["course__title", "course__code"]
    readonly_fields = ["id", "sha256", "created_at", "approved_at"]


@admin.register(PaperReport)
class PaperReportAdmin(admin.ModelAdmin):
    list_display = ["paper", "reason", "reported_by", "resolved", "created_at"]
    list_filter = ["reason", "resolved"]
