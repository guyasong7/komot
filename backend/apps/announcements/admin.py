from django.contrib import admin
from .models import Announcement, AnnouncementCategory, AcademicCalendar, ExaminationTimetable


@admin.register(AnnouncementCategory)
class AnnouncementCategoryAdmin(admin.ModelAdmin):
    list_display = ["name", "slug", "color"]
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Announcement)
class AnnouncementAdmin(admin.ModelAdmin):
    list_display = ["title", "category", "status", "is_pinned", "published_at"]
    list_filter = ["status", "is_pinned", "category"]
    search_fields = ["title"]


@admin.register(AcademicCalendar)
class AcademicCalendarAdmin(admin.ModelAdmin):
    list_display = ["title", "academic_year", "is_active"]


@admin.register(ExaminationTimetable)
class ExaminationTimetableAdmin(admin.ModelAdmin):
    list_display = ["title", "academic_year", "semester", "school", "is_active"]
