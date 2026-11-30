from django.urls import path
from .views import (
    SchoolListCreateView, SchoolDetailView,
    DepartmentsBySchoolView, DepartmentListCreateView,
    ProgrammesByDepartmentView, ProgrammeListCreateView,
    QualificationsByProgrammeView, QualificationListCreateView,
    LevelsByQualificationView, AcademicLevelListCreateView,
)

urlpatterns = [
    # Schools
    path("", SchoolListCreateView.as_view(), name="school-list"),
    path("<uuid:pk>/", SchoolDetailView.as_view(), name="school-detail"),
    path("<uuid:school_id>/departments/", DepartmentsBySchoolView.as_view(), name="school-departments"),

    # Departments
    path("departments/", DepartmentListCreateView.as_view(), name="department-list"),
    path("departments/<uuid:dept_id>/programmes/", ProgrammesByDepartmentView.as_view(), name="department-programmes"),

    # Programmes
    path("programmes/", ProgrammeListCreateView.as_view(), name="programme-list"),
    path("programmes/<uuid:prog_id>/qualifications/", QualificationsByProgrammeView.as_view(), name="programme-qualifications"),

    # Qualifications
    path("qualifications/", QualificationListCreateView.as_view(), name="qualification-list"),
    path("qualifications/<uuid:qual_id>/levels/", LevelsByQualificationView.as_view(), name="qualification-levels"),

    # Academic levels
    path("levels/", AcademicLevelListCreateView.as_view(), name="level-list"),
]
