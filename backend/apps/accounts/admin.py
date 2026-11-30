from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth import get_user_model

from .models import StudentProfile, ValidMatricule, MatriculeImportBatch

User = get_user_model()


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ["matricule", "first_name", "last_name", "email", "role", "is_verified", "date_joined"]
    list_filter = ["role", "is_verified", "is_active"]
    search_fields = ["matricule", "first_name", "last_name", "email"]
    ordering = ["-date_joined"]
    fieldsets = (
        (None, {"fields": ("matricule", "password")}),
        ("Personal info", {"fields": ("first_name", "last_name", "email")}),
        ("Permissions", {"fields": ("role", "is_verified", "is_active", "is_staff", "is_superuser", "groups", "user_permissions")}),
        ("Dates", {"fields": ("date_joined", "last_login")}),
    )
    add_fieldsets = (
        (None, {
            "classes": ("wide",),
            "fields": ("matricule", "password1", "password2", "role"),
        }),
    )


@admin.register(StudentProfile)
class StudentProfileAdmin(admin.ModelAdmin):
    list_display = ["user", "school", "programme", "qualification", "academic_level"]
    list_filter = ["school", "qualification"]
    search_fields = ["user__matricule", "user__first_name", "user__last_name"]


@admin.register(ValidMatricule)
class ValidMatriculeAdmin(admin.ModelAdmin):
    list_display = ["matricule", "imported_by", "imported_at"]
    search_fields = ["matricule"]


@admin.register(MatriculeImportBatch)
class MatriculeImportBatchAdmin(admin.ModelAdmin):
    list_display = ["file_name", "imported_by", "total_rows", "imported_count", "status", "created_at"]
    list_filter = ["status"]
    readonly_fields = ["id", "created_at"]
