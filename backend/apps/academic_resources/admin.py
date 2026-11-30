from django.contrib import admin
from .models import ReferenceMaterial, ReferenceProject, ResourceCategory, ResourceBookmark, ResourceDownload


@admin.register(ResourceCategory)
class ResourceCategoryAdmin(admin.ModelAdmin):
    list_display = ["name", "slug", "is_active"]
    prepopulated_fields = {"slug": ("name",)}


@admin.register(ReferenceMaterial)
class ReferenceMaterialAdmin(admin.ModelAdmin):
    list_display = ["title", "author", "school", "status", "download_count", "created_at"]
    list_filter = ["status", "school", "qualification"]
    search_fields = ["title", "author", "publisher"]


@admin.register(ReferenceProject)
class ReferenceProjectAdmin(admin.ModelAdmin):
    list_display = ["title", "student_name", "graduation_year", "school", "status", "created_at"]
    list_filter = ["status", "school"]
    search_fields = ["title", "student_name", "supervisor"]
