from django.urls import path
from .views import (
    QuestionPaperListView, QuestionPaperSubmitView, QuestionPaperDownloadView,
    AdminPaperListView, AdminPaperApproveView, AdminPaperRejectView,
    ReportPaperView, ExaminationTypeListCreateView,
)
from .dashboard_views import DashboardStatsView, CheckPaperExistsView

urlpatterns = [
    path("", QuestionPaperListView.as_view(), name="paper-list"),
    path("submit/", QuestionPaperSubmitView.as_view(), name="paper-submit"),
    path("<uuid:pk>/download/", QuestionPaperDownloadView.as_view(), name="paper-download"),
    path("<uuid:pk>/report/", ReportPaperView.as_view(), name="paper-report"),
    path("exam-types/", ExaminationTypeListCreateView.as_view(), name="exam-types"),
    path("dashboard/stats/", DashboardStatsView.as_view(), name="dashboard-stats"),
    path("check-exists/", CheckPaperExistsView.as_view(), name="check-paper-exists"),
    # Admin
    path("admin/papers/", AdminPaperListView.as_view(), name="admin-paper-list"),
    path("admin/papers/<uuid:pk>/approve/", AdminPaperApproveView.as_view(), name="admin-paper-approve"),
    path("admin/papers/<uuid:pk>/reject/", AdminPaperRejectView.as_view(), name="admin-paper-reject"),
]
