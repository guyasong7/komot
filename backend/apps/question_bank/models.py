"""
Question bank models — past examination papers.
"""
import uuid
from django.db import models
from django.conf import settings
from apps.schools.models import School, Department, Programme, Qualification, AcademicLevel
from apps.courses.models import AcademicYear, Semester, Course


class ExaminationType(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100, unique=True)   # e.g. Normal, Resit, Special
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "question_bank_exam_type"
        ordering = ["name"]

    def __str__(self):
        return self.name


class QuestionPaper(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending Review"
        APPROVED = "approved", "Approved"
        REJECTED = "rejected", "Rejected"
        FLAGGED = "flagged", "Flagged"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    # Academic metadata
    school = models.ForeignKey(School, on_delete=models.SET_NULL, null=True, blank=True, related_name="question_papers")
    department = models.ForeignKey(Department, on_delete=models.SET_NULL, null=True, blank=True, related_name="question_papers")
    programme = models.ForeignKey(Programme, on_delete=models.SET_NULL, null=True, blank=True, related_name="question_papers")
    qualification = models.ForeignKey(Qualification, on_delete=models.SET_NULL, null=True, blank=True, related_name="question_papers")
    academic_level = models.ForeignKey(AcademicLevel, on_delete=models.SET_NULL, null=True, blank=True, related_name="question_papers")
    course = models.ForeignKey(Course, on_delete=models.SET_NULL, null=True, blank=True, related_name="question_papers")
    academic_year = models.ForeignKey(AcademicYear, on_delete=models.SET_NULL, null=True, blank=True, related_name="question_papers")
    semester = models.ForeignKey(Semester, on_delete=models.SET_NULL, null=True, blank=True, related_name="question_papers")
    exam_type = models.ForeignKey(ExaminationType, on_delete=models.SET_NULL, null=True, blank=True, related_name="question_papers")

    # File info (using django-storages for S3)
    document = models.FileField(upload_to='approved/question_papers/%Y/%m/', max_length=500, blank=True, null=True)
    s3_key = models.CharField(max_length=500, blank=True)  # Keep for migration
    file_name = models.CharField(max_length=255)
    file_size = models.PositiveBigIntegerField(default=0)
    mime_type = models.CharField(max_length=100, blank=True)
    sha256 = models.CharField(max_length=64, blank=True, db_index=True)

    # Submission info
    submitted_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
        related_name="submitted_papers"
    )
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
        related_name="reviewed_papers"
    )

    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING, db_index=True)
    rejection_reason = models.TextField(blank=True)
    admin_notes = models.TextField(blank=True)

    download_count = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)
    approved_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "question_bank_paper"
        ordering = ["-created_at"]

    def __str__(self):
        course_str = str(self.course) if self.course else "Unknown course"
        year_str = str(self.academic_year) if self.academic_year else "Unknown year"
        return f"{course_str} – {year_str}"


class PaperReport(models.Model):
    """Students can flag incorrect or mislabelled papers."""

    class Reason(models.TextChoices):
        WRONG_COURSE = "wrong_course", "Wrong course"
        WRONG_YEAR = "wrong_year", "Wrong year"
        DUPLICATE = "duplicate", "Duplicate"
        ILLEGIBLE = "illegible", "Illegible"
        NOT_CUIB = "not_cuib", "Not a CUIB paper"
        OTHER = "other", "Other"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    paper = models.ForeignKey(QuestionPaper, on_delete=models.CASCADE, related_name="reports")
    reported_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name="paper_reports")
    reason = models.CharField(max_length=30, choices=Reason.choices)
    details = models.TextField(blank=True)
    resolved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "question_bank_paper_report"
        ordering = ["-created_at"]

    def __str__(self):
        return f"Report on {self.paper} – {self.reason}"
