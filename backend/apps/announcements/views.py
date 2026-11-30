from django.utils import timezone
from rest_framework import generics, permissions
from apps.accounts.permissions import IsAdminUser
from .models import Announcement, AnnouncementCategory, AcademicCalendar, ExaminationTimetable
from .serializers import (
    AnnouncementSerializer, AnnouncementCategorySerializer,
    AcademicCalendarSerializer, ExaminationTimetableSerializer,
)


class AnnouncementListView(generics.ListAPIView):
    serializer_class = AnnouncementSerializer
    permission_classes = [permissions.IsAuthenticated]
    search_fields = ["title", "body"]

    def get_queryset(self):
        now = timezone.now()
        return Announcement.objects.filter(status="published").exclude(
            expires_at__lt=now
        ).select_related("category")


class AnnouncementDetailView(generics.RetrieveAPIView):
    queryset = Announcement.objects.filter(status="published")
    serializer_class = AnnouncementSerializer
    permission_classes = [permissions.IsAuthenticated]


class AdminAnnouncementListCreateView(generics.ListCreateAPIView):
    queryset = Announcement.objects.all().select_related("category", "published_by")
    serializer_class = AnnouncementSerializer
    permission_classes = [IsAdminUser]

    def perform_create(self, serializer):
        serializer.save(
            published_by=self.request.user,
            published_at=timezone.now() if serializer.validated_data.get("status") == "published" else None,
        )


class AdminAnnouncementDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Announcement.objects.all()
    serializer_class = AnnouncementSerializer
    permission_classes = [IsAdminUser]


class AcademicCalendarListView(generics.ListAPIView):
    queryset = AcademicCalendar.objects.filter(is_active=True)
    serializer_class = AcademicCalendarSerializer
    permission_classes = [permissions.IsAuthenticated]


class ExaminationTimetableListView(generics.ListAPIView):
    queryset = ExaminationTimetable.objects.filter(is_active=True)
    serializer_class = ExaminationTimetableSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["school", "academic_year", "semester"]
