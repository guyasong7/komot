from django.contrib import admin
from .models import BulkUploadBatch, BulkUploadItem


class BulkUploadItemInline(admin.TabularInline):
    model = BulkUploadItem
    extra = 0
    readonly_fields = ["file_name", "status", "error_message"]


@admin.register(BulkUploadBatch)
class BulkUploadBatchAdmin(admin.ModelAdmin):
    list_display = ["id", "label", "uploaded_by", "total_files", "processed_count", "status", "created_at"]
    list_filter = ["status"]
    inlines = [BulkUploadItemInline]


@admin.register(BulkUploadItem)
class BulkUploadItemAdmin(admin.ModelAdmin):
    list_display = ["file_name", "batch", "status", "course_code", "academic_year"]
    list_filter = ["status"]
