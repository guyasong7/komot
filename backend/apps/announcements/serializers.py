from rest_framework import serializers
from .models import Announcement, AnnouncementCategory, AcademicCalendar, ExaminationTimetable


class AnnouncementCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = AnnouncementCategory
        fields = ["id", "name", "slug", "color"]


class AnnouncementSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True, default=None)
    category_color = serializers.CharField(source="category.color", read_only=True, default=None)

    class Meta:
        model = Announcement
        fields = [
            "id", "title", "body", "is_pinned", "status",
            "category_id", "category_name", "category_color",
            "published_at", "expires_at", "created_at",
        ]
        read_only_fields = ["created_at"]


class AcademicCalendarSerializer(serializers.ModelSerializer):
    class Meta:
        model = AcademicCalendar
        fields = ["id", "title", "academic_year", "description", "file_name", "is_active", "created_at"]


class ExaminationTimetableSerializer(serializers.ModelSerializer):
    class Meta:
        model = ExaminationTimetable
        fields = ["id", "title", "academic_year", "semester", "school", "file_name", "is_active", "created_at"]
