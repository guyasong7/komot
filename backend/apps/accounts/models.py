"""
KOMOT Accounts models.

Custom user model keyed on matricule number, plus StudentProfile
linking a user to their academic position.
"""
import uuid
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models
from django.utils import timezone


class UserManager(BaseUserManager):
    def create_user(self, matricule, password=None, **extra):
        if not matricule:
            raise ValueError("Matricule number is required.")
        matricule = self.normalize_matricule(matricule)
        user = self.model(matricule=matricule, **extra)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, matricule, password=None, **extra):
        extra.setdefault("is_staff", True)
        extra.setdefault("is_superuser", True)
        extra.setdefault("role", User.Role.ADMIN)
        extra.setdefault("is_verified", True)
        return self.create_user(matricule, password, **extra)

    @staticmethod
    def normalize_matricule(matricule: str) -> str:
        """Strip whitespace and uppercase the matricule."""
        return matricule.strip().upper()


class User(AbstractBaseUser, PermissionsMixin):
    class Role(models.TextChoices):
        STUDENT = "student", "Student"
        CONTENT_ADMIN = "content_admin", "Content Administrator"
        ADMIN = "admin", "Administrator"
        SUPERADMIN = "superadmin", "Super Administrator"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    matricule = models.CharField(max_length=50, unique=True, db_index=True)
    first_name = models.CharField(max_length=100, blank=True)
    last_name = models.CharField(max_length=100, blank=True)
    email = models.EmailField(blank=True)

    role = models.CharField(max_length=20, choices=Role.choices, default=Role.STUDENT)

    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    is_verified = models.BooleanField(
        default=False,
        help_text="Set by admin after confirming the student matricule is valid.",
    )

    date_joined = models.DateTimeField(default=timezone.now)
    last_login = models.DateTimeField(null=True, blank=True)

    objects = UserManager()

    USERNAME_FIELD = "matricule"
    REQUIRED_FIELDS = []

    class Meta:
        db_table = "accounts_user"
        verbose_name = "User"
        verbose_name_plural = "Users"
        ordering = ["-date_joined"]

    def __str__(self):
        return self.matricule

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}".strip() or self.matricule

    @property
    def is_admin(self):
        return self.role in (self.Role.ADMIN, self.Role.SUPERADMIN)


class StudentProfile(models.Model):
    """Extended academic profile attached to a student User."""

    user = models.OneToOneField(
        User, on_delete=models.CASCADE, related_name="profile", primary_key=True
    )
    school = models.ForeignKey(
        "schools.School",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="students",
    )
    department = models.ForeignKey(
        "schools.Department",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="students",
    )
    programme = models.ForeignKey(
        "schools.Programme",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="students",
    )
    qualification = models.ForeignKey(
        "schools.Qualification",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="students",
    )
    academic_level = models.ForeignKey(
        "schools.AcademicLevel",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="students",
    )

    bio = models.TextField(blank=True)
    avatar = models.ImageField(upload_to="avatars/", null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "accounts_student_profile"
        verbose_name = "Student Profile"

    def __str__(self):
        return f"Profile – {self.user.matricule}"


class ValidMatricule(models.Model):
    """
    Administrator-imported list of valid CUIB matricule numbers.
    Used to verify student registrations.
    """
    matricule = models.CharField(max_length=50, unique=True, db_index=True)
    imported_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        related_name="imported_matricules",
    )
    imported_at = models.DateTimeField(auto_now_add=True)
    notes = models.TextField(blank=True)

    class Meta:
        db_table = "accounts_valid_matricule"
        verbose_name = "Valid Matricule"

    def __str__(self):
        return self.matricule


class MatriculeImportBatch(models.Model):
    """Tracks a single CSV/Excel import of matricule numbers."""

    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        PROCESSING = "processing", "Processing"
        DONE = "done", "Done"
        FAILED = "failed", "Failed"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    imported_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, related_name="matricule_imports"
    )
    file_name = models.CharField(max_length=255)
    total_rows = models.PositiveIntegerField(default=0)
    imported_count = models.PositiveIntegerField(default=0)
    skipped_count = models.PositiveIntegerField(default=0)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    errors = models.JSONField(default=list)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "accounts_matricule_import_batch"
        verbose_name = "Matricule Import Batch"
        ordering = ["-created_at"]

    def __str__(self):
        return f"Import {self.file_name} – {self.status}"
