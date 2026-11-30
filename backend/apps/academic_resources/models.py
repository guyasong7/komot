"""
Academic resources models:
- ReferenceMaterial
- ReferenceProject
- Bookmark and Download tracking
"""
import uuid
from django.db import models
from django.conf import settings
from apps.schools.models import School, Department, Programme, Qualification, AcademicLevel
from apps.courses.models import AcademicYear, Semester, Course


class ResourceCategory(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "academic_resources_category"
        ordering = ["name"]

    def __str__(self):
        return self.name


class BaseResource(models.Model):
    """Abstract base shared by ReferenceMaterial and ReferenceProject."""

    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        PUBLISHED = "published", "Published"
        ARCHIVED = "archived", "Archived"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=300)
    description = models.TextField(blank=True)
    school = models.ForeignKey(School, on_delete=models.SET_NULL, null=True, blank=True)
    department = models.ForeignKey(Department, on_delete=models.SET_NULL, null=True, blank=True)
    programme = models.ForeignKey(Programme, on_delete=models.SET_NULL, null=True, blank=True)
    qualification = models.ForeignKey(Qualification, on_delete=models.SET_NULL, null=True, blank=True)
    academic_level = models.ForeignKey(AcademicLevel, on_delete=models.SET_NULL, null=True, blank=True)
    course = models.ForeignKey(Course, on_delete=models.SET_NULL, null=True, blank=True)
    academic_year = models.ForeignKey(AcademicYear, on_delete=models.SET_NULL, null=True, blank=True)

    # S3 object key — never a public URL
    s3_key = models.CharField(max_length=500)
    file_name = models.CharField(max_length=255)
    file_size = models.PositiveBigIntegerField(default=0)  # bytes
    mime_type = models.CharField(max_length=100, blank=True)

    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PUBLISHED)
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True
    )
    download_count = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True
        ordering = ["-created_at"]

    def __str__(self):
        return self.title


class ReferenceMaterial(BaseResource):
    author = models.CharField(max_length=200, blank=True)
    publisher = models.CharField(max_length=200, blank=True)
    edition = models.CharField(max_length=50, blank=True)
    isbn = models.CharField(max_length=20, blank=True)
    category = models.ForeignKey(
        ResourceCategory, on_delete=models.SET_NULL, null=True, blank=True,
        related_name="reference_materials"
    )

    class Meta:
        db_table = "academic_resources_reference_material"
        ordering = ["-created_at"]

    def __str__(self):
        return self.title


class ReferenceProject(BaseResource):
    student_name = models.CharField(max_length=200, blank=True)
    graduation_year = models.CharField(max_length=10, blank=True)
    supervisor = models.CharField(max_length=200, blank=True)
    category = models.ForeignKey(
        ResourceCategory, on_delete=models.SET_NULL, null=True, blank=True,
        related_name="reference_projects"
    )

    class Meta:
        db_table = "academic_resources_reference_project"
        ordering = ["-created_at"]

    def __str__(self):
        return self.title


class ResourceBookmark(models.Model):
    """Student bookmarks for reference materials and projects."""

    class ResourceType(models.TextChoices):
        MATERIAL = "material", "Reference Material"
        PROJECT = "project", "Reference Project"
        QUESTION = "question", "Past Question"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="bookmarks")
    resource_type = models.CharField(max_length=20, choices=ResourceType.choices)
    resource_id = models.UUIDField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "academic_resources_bookmark"
        unique_together = [("user", "resource_type", "resource_id")]
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.user} bookmarked {self.resource_type}:{self.resource_id}"


class ResourceDownload(models.Model):
    """Tracks every document download."""

    class ResourceType(models.TextChoices):
        MATERIAL = "material", "Reference Material"
        PROJECT = "project", "Reference Project"
        QUESTION = "question", "Past Question"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    resource_type = models.CharField(max_length=20, choices=ResourceType.choices)
    resource_id = models.UUIDField()
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "academic_resources_download"
        ordering = ["-created_at"]
