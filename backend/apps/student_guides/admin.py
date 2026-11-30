from django.contrib import admin
from .models import GuideCategory, StudentGuide, GuideStep, GuideAttachment


@admin.register(GuideCategory)
class GuideCategoryAdmin(admin.ModelAdmin):
    list_display = ["name", "order", "is_active"]
    prepopulated_fields = {"slug": ("name",)}


@admin.register(StudentGuide)
class StudentGuideAdmin(admin.ModelAdmin):
    list_display = ["title", "category", "status", "helpful_count", "updated_at"]
    list_filter = ["status", "category"]
    search_fields = ["title", "short_description"]
    prepopulated_fields = {"slug": ("title",)}


class GuideStepInline(admin.TabularInline):
    model = GuideStep
    extra = 1
    ordering = ["order"]
