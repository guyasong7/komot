from django.urls import path
from .views import (
    GuideCategoryListView, StudentGuideListView, StudentGuideDetailView,
    AdminGuideListCreateView, AdminGuideDetailView, MarkHelpfulView,
)

urlpatterns = [
    path("categories/", GuideCategoryListView.as_view(), name="guide-categories"),
    path("", StudentGuideListView.as_view(), name="guide-list"),
    path("<slug:slug>/", StudentGuideDetailView.as_view(), name="guide-detail"),
    path("<uuid:pk>/helpful/", MarkHelpfulView.as_view(), name="guide-helpful"),
    path("admin/guides/", AdminGuideListCreateView.as_view(), name="admin-guide-list"),
    path("admin/guides/<uuid:pk>/", AdminGuideDetailView.as_view(), name="admin-guide-detail"),
]
