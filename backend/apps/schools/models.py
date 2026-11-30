"""
Academic structure models:
School → Department → Programme → Qualification → AcademicLevel

All are administrator-configurable — no hardcoded programme logic.
"""
import uuid
from django.db import models


class School(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=200, unique=True)
    short_name = models.CharField(max_length=20, blank=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    order = models.PositiveSmallIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "schools_school"
        ordering = ["order", "name"]

    def __str__(self):
        return self.name


class Department(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    school = models.ForeignKey(School, on_delete=models.CASCADE, related_name="departments")
    name = models.CharField(max_length=200)
    short_name = models.CharField(max_length=20, blank=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "schools_department"
        unique_together = [("school", "name")]
        ordering = ["name"]

    def __str__(self):
        return f"{self.name} ({self.school.short_name or self.school.name})"


class Programme(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    department = models.ForeignKey(Department, on_delete=models.CASCADE, related_name="programmes")
    school = models.ForeignKey(School, on_delete=models.CASCADE, related_name="programmes")
    name = models.CharField(max_length=200)
    short_name = models.CharField(max_length=30, blank=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "schools_programme"
        unique_together = [("department", "name")]
        ordering = ["name"]

    def __str__(self):
        return self.name


class Qualification(models.Model):
    """e.g. HND, BSc, BTech, MSc, MBA, Top-up"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100, unique=True)
    short_name = models.CharField(max_length=20, blank=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        db_table = "schools_qualification"
        ordering = ["order", "name"]

    def __str__(self):
        return self.name


class ProgrammeQualification(models.Model):
    """Links a programme to the qualifications it offers."""
    programme = models.ForeignKey(Programme, on_delete=models.CASCADE, related_name="programme_qualifications")
    qualification = models.ForeignKey(Qualification, on_delete=models.CASCADE, related_name="programme_qualifications")

    class Meta:
        db_table = "schools_programme_qualification"
        unique_together = [("programme", "qualification")]

    def __str__(self):
        return f"{self.programme} – {self.qualification}"


class AcademicLevel(models.Model):
    """
    e.g. HND 1, HND 2, Level 100, Level 200, Year 1, Year 2.
    Linked to a qualification so the frontend can show relevant levels
    after a qualification is selected.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    qualification = models.ForeignKey(Qualification, on_delete=models.CASCADE, related_name="levels")
    name = models.CharField(max_length=100)
    order = models.PositiveSmallIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "schools_academic_level"
        unique_together = [("qualification", "name")]
        ordering = ["order", "name"]

    def __str__(self):
        return f"{self.qualification.short_name or self.qualification.name} – {self.name}"
