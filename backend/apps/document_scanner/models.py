import uuid
from django.db import models
from django.conf import settings


class ReceiptScan(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        PROCESSING = "processing", "Processing"
        DONE = "done", "Done"
        FAILED = "failed", "Failed"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="receipt_scans"
    )
    # S3 key — always private, never public
    s3_key = models.CharField(max_length=500)
    file_name = models.CharField(max_length=255)
    file_size = models.PositiveBigIntegerField(default=0)
    mime_type = models.CharField(max_length=100, blank=True)

    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    raw_text = models.TextField(blank=True)
    ocr_confidence = models.FloatField(null=True, blank=True)
    error_message = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    processed_at = models.DateTimeField(null=True, blank=True)

    # Soft-delete after retention period
    deleted_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "scanner_receipt_scan"
        ordering = ["-created_at"]

    def __str__(self):
        return f"Scan {self.id} – {self.user.matricule}"


class ExtractedField(models.Model):
    """Individual field extracted from a receipt scan."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    scan = models.ForeignKey(ReceiptScan, on_delete=models.CASCADE, related_name="fields")
    field_name = models.CharField(max_length=100)   # e.g. "student_name", "amount", "reference"
    field_value = models.TextField(blank=True)
    confidence = models.FloatField(null=True, blank=True)
    is_uncertain = models.BooleanField(default=False)

    class Meta:
        db_table = "scanner_extracted_field"
        ordering = ["field_name"]

    def __str__(self):
        return f"{self.field_name}: {self.field_value}"
