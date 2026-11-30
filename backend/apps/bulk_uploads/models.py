import uuid
from django.db import models
from django.conf import settings


class BulkUploadBatch(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        PROCESSING = "processing", "Processing"
        REVIEW = "review", "Awaiting Review"
        DONE = "done", "Done"
        FAILED = "failed", "Failed"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name="bulk_batches"
    )
    label = models.CharField(max_length=200, blank=True)
    total_files = models.PositiveIntegerField(default=0)
    processed_count = models.PositiveIntegerField(default=0)
    approved_count = models.PositiveIntegerField(default=0)
    failed_count = models.PositiveIntegerField(default=0)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    metadata_file_name = models.CharField(max_length=255, blank=True)
    errors = models.JSONField(default=list)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "bulk_uploads_batch"
        ordering = ["-created_at"]

    def __str__(self):
        return f"Batch {self.id} – {self.status} ({self.total_files} files)"


class BulkUploadItem(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        UPLOADED = "uploaded", "Uploaded to S3"
        PROCESSING = "processing", "Processing"
        VERIFIED = "verified", "Verification Done"
        APPROVED = "approved", "Approved"
        REJECTED = "rejected", "Rejected"
        FAILED = "failed", "Failed"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    batch = models.ForeignKey(BulkUploadBatch, on_delete=models.CASCADE, related_name="items")
    paper_id = models.UUIDField(null=True, blank=True)  # set after QuestionPaper is created
    file_name = models.CharField(max_length=255)
    s3_key = models.CharField(max_length=500, blank=True)

    # Metadata from CSV/Excel or form
    school_name = models.CharField(max_length=200, blank=True)
    department_name = models.CharField(max_length=200, blank=True)
    programme_name = models.CharField(max_length=200, blank=True)
    qualification_name = models.CharField(max_length=100, blank=True)
    level_name = models.CharField(max_length=100, blank=True)
    course_code = models.CharField(max_length=20, blank=True)
    course_title = models.CharField(max_length=200, blank=True)
    academic_year = models.CharField(max_length=20, blank=True)
    semester = models.CharField(max_length=50, blank=True)
    exam_type = models.CharField(max_length=100, blank=True)

    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    error_message = models.TextField(blank=True)
    metadata_errors = models.JSONField(default=list)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "bulk_uploads_item"
        ordering = ["file_name"]

    def __str__(self):
        return f"{self.file_name} – {self.status}"
