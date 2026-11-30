from django.contrib import admin
from .models import School, Department, Programme, Qualification, AcademicLevel, ProgrammeQualification


@admin.register(School)
class SchoolAdmin(admin.ModelAdmin):
    list_display = ["name", "short_name", "is_active", "order"]
    list_editable = ["order", "is_active"]
    search_fields = ["name"]


@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    list_display = ["name", "school", "is_active"]
    list_filter = ["school", "is_active"]
    search_fields = ["name"]


@admin.register(Programme)
class ProgrammeAdmin(admin.ModelAdmin):
    list_display = ["name", "department", "school", "is_active"]
    list_filter = ["school", "department", "is_active"]
    search_fields = ["name"]


@admin.register(Qualification)
class QualificationAdmin(admin.ModelAdmin):
    list_display = ["name", "short_name", "order", "is_active"]
    list_editable = ["order", "is_active"]


@admin.register(AcademicLevel)
class AcademicLevelAdmin(admin.ModelAdmin):
    list_display = ["name", "qualification", "order", "is_active"]
    list_filter = ["qualification"]
    list_editable = ["order", "is_active"]


@admin.register(ProgrammeQualification)
class ProgrammeQualificationAdmin(admin.ModelAdmin):
    list_display = ["programme", "qualification"]
    list_filter = ["qualification"]
