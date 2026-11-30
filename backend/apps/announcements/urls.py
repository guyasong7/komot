from django.urls import path
from .views import (
    AnnouncementListView, AnnouncementDetailView,
    AdminAnnouncementListCreateView, AdminAnnouncementDetailView,
    AcademicCalendarListView, ExaminationTimetableListView,
)

urlpatterns = [
    path("", AnnouncementListView.as_view(), name="announcement-list"),
    path("<uuid:pk>/", AnnouncementDetailView.as_view(), name="announcement-detail"),
    path("admin/", AdminAnnouncementListCreateView.as_view(), name="admin-announcement-list"),
    path("admin/<uuid:pk>/", AdminAnnouncementDetailView.as_view(), name="admin-announcement-detail"),
    path("calendars/", AcademicCalendarListView.as_view(), name="academic-calendar-list"),
    path("timetables/", ExaminationTimetableListView.as_view(), name="exam-timetable-list"),
]
