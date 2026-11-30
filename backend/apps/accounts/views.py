"""
Accounts views — registration, login, profile, password change,
matricule import (admin only).
"""
import csv
import io
import logging

from django.contrib.auth import get_user_model
from django.db import IntegrityError
from rest_framework import generics, permissions, status
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from apps.audit_logs.utils import log_action
from .models import StudentProfile, ValidMatricule, MatriculeImportBatch
from .permissions import IsAdminUser
from .serializers import (
    CustomTokenObtainPairSerializer,
    RegisterSerializer,
    UserMeSerializer,
    StudentProfileSerializer,
    ChangePasswordSerializer,
)

logger = logging.getLogger("komot")
User = get_user_model()


class LoginThrottle(AnonRateThrottle):
    rate = "5/minute"
    scope = "login"


class LoginView(TokenObtainPairView):
    """POST /api/auth/login/ — returns access + refresh JWT."""
    serializer_class = CustomTokenObtainPairSerializer
    throttle_classes = [LoginThrottle]


class RegisterView(generics.CreateAPIView):
    """POST /api/auth/register/ — create a new student account."""
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        log_action(user, "REGISTER", f"New account: {user.matricule}")
        return Response(
            {
                "user": UserMeSerializer(user).data,
                "access": str(refresh.access_token),
                "refresh": str(refresh),
            },
            status=status.HTTP_201_CREATED,
        )


class LogoutView(APIView):
    """POST /api/auth/logout/ — blacklist the refresh token."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data.get("refresh")
            token = RefreshToken(refresh_token)
            token.blacklist()
            log_action(request.user, "LOGOUT", "User logged out")
            return Response({"detail": "Logged out successfully."})
        except Exception as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)


class MeView(generics.RetrieveUpdateAPIView):
    """GET/PATCH /api/auth/me/ — retrieve or update current user info."""
    serializer_class = UserMeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user

    def update(self, request, *args, **kwargs):
        kwargs["partial"] = True
        return super().update(request, *args, **kwargs)


class ProfileView(generics.RetrieveUpdateAPIView):
    """GET/PATCH /api/auth/profile/ — student academic profile."""
    serializer_class = StudentProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        profile, _ = StudentProfile.objects.get_or_create(user=self.request.user)
        return profile

    def update(self, request, *args, **kwargs):
        kwargs["partial"] = True
        return super().update(request, *args, **kwargs)


class ChangePasswordView(APIView):
    """POST /api/auth/change-password/ — change authenticated user's password."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = request.user
        if not user.check_password(serializer.validated_data["old_password"]):
            return Response(
                {"old_password": "Incorrect password."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        user.set_password(serializer.validated_data["new_password"])
        user.save(update_fields=["password"])
        log_action(user, "CHANGE_PASSWORD", "Password changed")
        return Response({"detail": "Password updated successfully."})


class MatriculeImportView(APIView):
    """
    POST /api/auth/import-matricules/
    Admin-only: upload a CSV or plain text file of valid matricule numbers.
    """
    permission_classes = [IsAdminUser]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        file_obj = request.FILES.get("file")
        if not file_obj:
            return Response({"detail": "No file provided."}, status=status.HTTP_400_BAD_REQUEST)

        content_type = file_obj.content_type
        if content_type not in ("text/csv", "text/plain", "application/vnd.ms-excel"):
            return Response(
                {"detail": "Only CSV or plain text files are accepted."},
                status=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            )

        batch = MatriculeImportBatch.objects.create(
            imported_by=request.user,
            file_name=file_obj.name,
            status=MatriculeImportBatch.Status.PROCESSING,
        )

        imported = 0
        skipped = 0
        errors = []
        try:
            decoded = file_obj.read().decode("utf-8")
            reader = csv.reader(io.StringIO(decoded))
            rows = list(reader)
            batch.total_rows = len(rows)

            for i, row in enumerate(rows, start=1):
                if not row:
                    continue
                raw = row[0].strip().upper()
                if not raw or raw in ("MATRICULE", "MATRIC", "ID"):
                    skipped += 1
                    continue
                try:
                    ValidMatricule.objects.update_or_create(
                        matricule=raw,
                        defaults={"imported_by": request.user},
                    )
                    # If this matricule already registered, verify that user
                    User.objects.filter(matricule=raw).update(is_verified=True)
                    imported += 1
                except IntegrityError:
                    skipped += 1
                except Exception as exc:
                    errors.append({"row": i, "value": raw, "error": str(exc)})

            batch.imported_count = imported
            batch.skipped_count = skipped
            batch.errors = errors
            batch.status = MatriculeImportBatch.Status.DONE
            batch.save()

            log_action(
                request.user,
                "IMPORT_MATRICULES",
                f"Imported {imported} matricules from {file_obj.name}",
            )
        except Exception as exc:
            batch.status = MatriculeImportBatch.Status.FAILED
            batch.errors = [{"error": str(exc)}]
            batch.save()
            return Response({"detail": str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        return Response(
            {
                "batch_id": str(batch.id),
                "total_rows": batch.total_rows,
                "imported": imported,
                "skipped": skipped,
                "errors": errors,
            },
            status=status.HTTP_201_CREATED,
        )


class VerifyStudentView(APIView):
    """
    PATCH /api/auth/students/<pk>/verify/
    Admin-only: manually verify a student account.
    """
    permission_classes = [IsAdminUser]

    def patch(self, request, pk):
        try:
            user = User.objects.get(pk=pk, role=User.Role.STUDENT)
        except User.DoesNotExist:
            return Response({"detail": "Student not found."}, status=status.HTTP_404_NOT_FOUND)
        user.is_verified = True
        user.save(update_fields=["is_verified"])
        log_action(request.user, "VERIFY_STUDENT", f"Verified student: {user.matricule}")
        return Response({"detail": "Student verified."})


class StudentListView(generics.ListAPIView):
    """GET /api/auth/students/ — paginated list of students (admin only)."""
    serializer_class = UserMeSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        qs = User.objects.filter(role=User.Role.STUDENT).select_related("profile")
        verified = self.request.query_params.get("verified")
        if verified is not None:
            qs = qs.filter(is_verified=verified.lower() == "true")
        return qs
