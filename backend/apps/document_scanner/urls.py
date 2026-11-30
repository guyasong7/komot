from django.urls import path
from .views import ScanReceiptView, ScanStatusView, ScanListView

urlpatterns = [
    path("scan/", ScanReceiptView.as_view(), name="scanner-scan"),
    path("scans/", ScanListView.as_view(), name="scanner-list"),
    path("scans/<uuid:pk>/", ScanStatusView.as_view(), name="scanner-status"),
]
