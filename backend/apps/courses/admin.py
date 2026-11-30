from django.contrib import admin
from .models import AcademicYear, Semester, Course


@admin.register(AcademicYear)
class AcademicYearAdmin(admin.ModelAdmin):
    list_display = ["name", "is_current"]
    list_editable = ["is_current"]


@admin.register(Semester)
class SemesterAdmin(admin.ModelAdmin):
    list_display = ["name", "short_name", "order"]
    list_editable = ["order"]


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ["code", "title", "school", "department", "is_active"]
    list_filter = ["school", "department", "qualification", "is_active"]
    search_fields = ["code", "title"]
