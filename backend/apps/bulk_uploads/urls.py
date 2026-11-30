from django.urls import path
from .views import BulkUploadCreateView, BulkUploadBatchListView, BulkUploadBatchDetailView

urlpatterns = [
    path("", BulkUploadBatchListView.as_view(), name="bulk-batch-list"),
    path("upload/", BulkUploadCreateView.as_view(), name="bulk-upload"),
    path("<uuid:pk>/", BulkUploadBatchDetailView.as_view(), name="bulk-batch-detail"),
]
