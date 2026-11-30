from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("apps.accounts.urls")),
    path("api/schools/", include("apps.schools.urls")),
    path("api/courses/", include("apps.courses.urls")),
    path("api/library/", include("apps.academic_resources.urls")),
    path("api/question-bank/", include("apps.question_bank.urls")),
    path("api/verification/", include("apps.document_verification.urls")),
    path("api/bulk-uploads/", include("apps.bulk_uploads.urls")),
    path("api/guides/", include("apps.student_guides.urls")),
    path("api/scanner/", include("apps.document_scanner.urls")),
    path("api/announcements/", include("apps.announcements.urls")),
    path("api/audit/", include("apps.audit_logs.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
