from django.urls import path
from .views import VerificationResultDetailView, VerificationResultListView

urlpatterns = [
    path("", VerificationResultListView.as_view(), name="verification-list"),
    path("<uuid:paper_id>/", VerificationResultDetailView.as_view(), name="verification-detail"),
]
