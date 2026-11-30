from django_filters import rest_framework as filters
from rest_framework import generics, permissions
from apps.accounts.permissions import IsAdminUser
from .models import AcademicYear, Semester, Course
from .serializers import AcademicYearSerializer, SemesterSerializer, CourseSerializer


class CourseFilter(filters.FilterSet):
    school = filters.UUIDFilter(field_name="school_id")
    department = filters.UUIDFilter(field_name="department_id")
    programme = filters.UUIDFilter(field_name="programme_id")
    qualification = filters.UUIDFilter(field_name="qualification_id")
    level = filters.UUIDFilter(field_name="academic_level_id")

    class Meta:
        model = Course
        fields = ["school", "department", "programme", "qualification", "level"]


class AcademicYearListCreateView(generics.ListCreateAPIView):
    queryset = AcademicYear.objects.all()
    serializer_class = AcademicYearSerializer

    def get_permissions(self):
        return [permissions.AllowAny()] if self.request.method == "GET" else [IsAdminUser()]


class SemesterListCreateView(generics.ListCreateAPIView):
    queryset = Semester.objects.all()
    serializer_class = SemesterSerializer

    def get_permissions(self):
        return [permissions.AllowAny()] if self.request.method == "GET" else [IsAdminUser()]


class CourseListCreateView(generics.ListCreateAPIView):
    queryset = Course.objects.filter(is_active=True).select_related("school", "department", "programme")
    serializer_class = CourseSerializer
    filterset_class = CourseFilter
    search_fields = ["title", "code"]

    def get_permissions(self):
        return [permissions.AllowAny()] if self.request.method == "GET" else [IsAdminUser()]


class CourseDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Course.objects.all()
    serializer_class = CourseSerializer

    def get_permissions(self):
        return [permissions.AllowAny()] if self.request.method == "GET" else [IsAdminUser()]
