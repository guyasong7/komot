"""
Schools app views — public read, admin write.
Dependent dropdown endpoints used by registration form.
"""
from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsAdminUser
from .models import School, Department, Programme, Qualification, AcademicLevel
from .serializers import (
    SchoolSerializer, SchoolMinimalSerializer,
    DepartmentSerializer,
    ProgrammeSerializer,
    QualificationSerializer,
    AcademicLevelSerializer,
)


class SchoolListCreateView(generics.ListCreateAPIView):
    queryset = School.objects.filter(is_active=True)
    serializer_class = SchoolSerializer

    def get_permissions(self):
        if self.request.method == "GET":
            return [permissions.AllowAny()]
        return [IsAdminUser()]


class SchoolDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = School.objects.all()
    serializer_class = SchoolSerializer

    def get_permissions(self):
        if self.request.method == "GET":
            return [permissions.AllowAny()]
        return [IsAdminUser()]


class DepartmentsBySchoolView(generics.ListAPIView):
    """GET /api/schools/<school_id>/departments/ — for dependent dropdown."""
    serializer_class = DepartmentSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return Department.objects.filter(
            school_id=self.kwargs["school_id"], is_active=True
        ).prefetch_related("programmes")


class ProgrammesByDepartmentView(generics.ListAPIView):
    """GET /api/schools/departments/<dept_id>/programmes/ — for dependent dropdown."""
    serializer_class = ProgrammeSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return Programme.objects.filter(
            department_id=self.kwargs["dept_id"], is_active=True
        )


class QualificationsByProgrammeView(generics.ListAPIView):
    """GET /api/schools/programmes/<prog_id>/qualifications/ — for dependent dropdown."""
    serializer_class = QualificationSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return Qualification.objects.filter(
            programme_qualifications__programme_id=self.kwargs["prog_id"],
            is_active=True,
        )


class LevelsByQualificationView(generics.ListAPIView):
    """GET /api/schools/qualifications/<qual_id>/levels/ — for dependent dropdown."""
    serializer_class = AcademicLevelSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return AcademicLevel.objects.filter(
            qualification_id=self.kwargs["qual_id"], is_active=True
        )


class DepartmentListCreateView(generics.ListCreateAPIView):
    queryset = Department.objects.filter(is_active=True)
    serializer_class = DepartmentSerializer

    def get_permissions(self):
        if self.request.method == "GET":
            return [permissions.AllowAny()]
        return [IsAdminUser()]


class ProgrammeListCreateView(generics.ListCreateAPIView):
    queryset = Programme.objects.filter(is_active=True)
    serializer_class = ProgrammeSerializer

    def get_permissions(self):
        if self.request.method == "GET":
            return [permissions.AllowAny()]
        return [IsAdminUser()]


class QualificationListCreateView(generics.ListCreateAPIView):
    queryset = Qualification.objects.filter(is_active=True)
    serializer_class = QualificationSerializer

    def get_permissions(self):
        if self.request.method == "GET":
            return [permissions.AllowAny()]
        return [IsAdminUser()]


class AcademicLevelListCreateView(generics.ListCreateAPIView):
    queryset = AcademicLevel.objects.filter(is_active=True)
    serializer_class = AcademicLevelSerializer

    def get_permissions(self):
        if self.request.method == "GET":
            return [permissions.AllowAny()]
        return [IsAdminUser()]
