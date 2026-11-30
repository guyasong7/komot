import uuid
from django.db import models
from django.conf import settings


class DocumentVerificationResult(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        PASSED = "passed", "Passed Initial Checks"
        POSSIBLE_DUPLICATE = "possible_duplicate", "Possible Duplicate"
        INSTITUTION_UNCONFIRMED = "institution_unconfirmed", "Institution Not Confirmed"
        INCOMPLETE_OCR = "incomplete_ocr", "OCR Extraction Incomplete"
        NEEDS_REVIEW = "needs_review", "Needs Manual Review"
        REJECTED = "rejected", "Rejected"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    paper_id = models.UUIDField(db_index=True)  # references QuestionPaper
    status = models.CharField(max_length=40, choices=Status.choices, default=Status.PENDING)

    # OCR results
    raw_text = models.TextField(blank=True)
    extracted_university = models.CharField(max_length=200, blank=True)
    extracted_department = models.CharField(max_length=200, blank=True)
    extracted_course_title = models.CharField(max_length=300, blank=True)
    extracted_course_code = models.CharField(max_length=50, blank=True)
    extracted_year = models.CharField(max_length=20, blank=True)
    extracted_semester = models.CharField(max_length=50, blank=True)
    extracted_date = models.CharField(max_length=50, blank=True)

    # CUIB identification
    cuib_confidence = models.FloatField(null=True, blank=True)
    cuib_signals = models.JSONField(default=list)  # list of matched signals

    # Duplicate detection
    sha256_duplicate_id = models.UUIDField(null=True, blank=True)
    image_hash_duplicate_id = models.UUIDField(null=True, blank=True)
    text_similarity_score = models.FloatField(null=True, blank=True)
    text_duplicate_id = models.UUIDField(null=True, blank=True)

    # Flags
    flags = models.JSONField(default=list)   # list of warning strings
    processing_errors = models.JSONField(default=list)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "verification_result"
        ordering = ["-created_at"]

    def __str__(self):
        return f"Verification {self.paper_id} – {self.status}"


class DuplicateMatch(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    paper_id = models.UUIDField()          # the paper being verified
    matched_paper_id = models.UUIDField()  # the existing paper it matched
    match_type = models.CharField(max_length=30)  # sha256, image_hash, text_similarity, metadata
    similarity_score = models.FloatField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "verification_duplicate_match"
        ordering = ["-similarity_score"]

    def __str__(self):
        return f"{self.paper_id} ~ {self.matched_paper_id} ({self.match_type})"
