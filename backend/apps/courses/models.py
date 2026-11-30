"""
Course and academic year/semester models.
"""
import uuid
from django.db import models
from apps.schools.models import School, Department, Programme, Qualification, AcademicLevel


class AcademicYear(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=20, unique=True)  # e.g. "2023/2024"
    is_current = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "courses_academic_year"
        ordering = ["-name"]

    def __str__(self):
        return self.name


class Semester(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=50)   # e.g. "First Semester", "Second Semester"
    short_name = models.CharField(max_length=10, blank=True)  # e.g. "SEM 1"
    order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        db_table = "courses_semester"
        ordering = ["order"]

    def __str__(self):
        return self.name


class Course(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    school = models.ForeignKey(School, on_delete=models.CASCADE, related_name="courses")
    department = models.ForeignKey(Department, on_delete=models.SET_NULL, null=True, blank=True, related_name="courses")
    programme = models.ForeignKey(Programme, on_delete=models.SET_NULL, null=True, blank=True, related_name="courses")
    qualification = models.ForeignKey(Qualification, on_delete=models.SET_NULL, null=True, blank=True, related_name="courses")
    academic_level = models.ForeignKey(AcademicLevel, on_delete=models.SET_NULL, null=True, blank=True, related_name="courses")

    code = models.CharField(max_length=20, blank=True, db_index=True)   # e.g. "CS101"
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    credit_hours = models.PositiveSmallIntegerField(default=3)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "courses_course"
        unique_together = [("school", "code")]
        ordering = ["title"]

    def __str__(self):
        if self.code:
            return f"{self.code} – {self.title}"
        return self.title
