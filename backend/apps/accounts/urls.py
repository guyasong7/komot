from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    LoginView,
    RegisterView,
    LogoutView,
    MeView,
    ProfileView,
    ChangePasswordView,
    MatriculeImportView,
    VerifyStudentView,
    StudentListView,
)

urlpatterns = [
    path("login/", LoginView.as_view(), name="auth-login"),
    path("register/", RegisterView.as_view(), name="auth-register"),
    path("logout/", LogoutView.as_view(), name="auth-logout"),
    path("token/refresh/", TokenRefreshView.as_view(), name="auth-token-refresh"),
    path("me/", MeView.as_view(), name="auth-me"),
    path("profile/", ProfileView.as_view(), name="auth-profile"),
    path("change-password/", ChangePasswordView.as_view(), name="auth-change-password"),
    path("import-matricules/", MatriculeImportView.as_view(), name="auth-import-matricules"),
    path("students/", StudentListView.as_view(), name="auth-students"),
    path("students/<uuid:pk>/verify/", VerifyStudentView.as_view(), name="auth-verify-student"),
]
