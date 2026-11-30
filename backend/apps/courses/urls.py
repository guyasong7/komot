from django.urls import path
from .views import AcademicYearListCreateView, SemesterListCreateView, CourseListCreateView, CourseDetailView

urlpatterns = [
    path("academic-years/", AcademicYearListCreateView.as_view(), name="academic-year-list"),
    path("semesters/", SemesterListCreateView.as_view(), name="semester-list"),
    path("", CourseListCreateView.as_view(), name="course-list"),
    path("<uuid:pk>/", CourseDetailView.as_view(), name="course-detail"),
]
