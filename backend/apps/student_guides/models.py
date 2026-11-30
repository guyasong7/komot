import uuid
from django.db import models
from django.conf import settings


class GuideCategory(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True)
    icon = models.CharField(max_length=50, blank=True)
    order = models.PositiveSmallIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "guides_category"
        ordering = ["order", "name"]

    def __str__(self):
        return self.name


class StudentGuide(models.Model):
    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        PUBLISHED = "published", "Published"
        ARCHIVED = "archived", "Archived"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    category = models.ForeignKey(GuideCategory, on_delete=models.SET_NULL, null=True, blank=True, related_name="guides")
    title = models.CharField(max_length=300)
    slug = models.SlugField(unique=True, max_length=320)
    short_description = models.CharField(max_length=500, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.DRAFT)
    helpful_count = models.PositiveIntegerField(default=0)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="created_guides")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "guides_student_guide"
        ordering = ["category__order", "title"]

    def __str__(self):
        return self.title


class GuideStep(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    guide = models.ForeignKey(StudentGuide, on_delete=models.CASCADE, related_name="steps")
    order = models.PositiveSmallIntegerField(default=0)
    title = models.CharField(max_length=200)
    content = models.TextField()
    screenshot_s3_key = models.CharField(max_length=500, blank=True)
    screenshot_file_name = models.CharField(max_length=255, blank=True)

    class Meta:
        db_table = "guides_step"
        ordering = ["order"]

    def __str__(self):
        return f"{self.guide.title} – Step {self.order}: {self.title}"


class GuideAttachment(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    guide = models.ForeignKey(StudentGuide, on_delete=models.CASCADE, related_name="attachments")
    title = models.CharField(max_length=200)
    s3_key = models.CharField(max_length=500)
    file_name = models.CharField(max_length=255)
    file_size = models.PositiveBigIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "guides_attachment"

    def __str__(self):
        return f"{self.guide.title} – {self.title}"


class GuideHelpful(models.Model):
    """Tracks which students marked a guide as helpful."""
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="helpful_guides")
    guide = models.ForeignKey(StudentGuide, on_delete=models.CASCADE, related_name="helpful_votes")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "guides_helpful"
        unique_together = [("user", "guide")]
