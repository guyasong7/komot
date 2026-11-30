from rest_framework.permissions import BasePermission
from django.contrib.auth import get_user_model

User = get_user_model()


class IsAdminUser(BasePermission):
    """Allow access only to admin or superadmin role users."""

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role in (User.Role.ADMIN, User.Role.SUPERADMIN, User.Role.CONTENT_ADMIN)
        )


class IsStrictAdminUser(BasePermission):
    """Allow access only to admin or superadmin (not content admin)."""

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role in (User.Role.ADMIN, User.Role.SUPERADMIN)
        )


class IsVerifiedStudent(BasePermission):
    """Allow access only to verified students."""

    message = "Your account is pending verification by an administrator."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_verified
        )
