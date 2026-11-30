import boto3
from django.conf import settings
from django.db.models import F
from django.utils import timezone
from django_filters import rest_framework as filters
from rest_framework import generics, permissions, status
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsAdminUser
from apps.academic_resources.models import ResourceDownload
from apps.audit_logs.utils import log_action
from .models import QuestionPaper, ExaminationType, PaperReport
from .serializers import (
    QuestionPaperSerializer, QuestionPaperAdminSerializer,
    ExaminationTypeSerializer, PaperReportSerializer,
)


class PaperFilter(filters.FilterSet):
    school = filters.UUIDFilter(field_name="school_id")
    department = filters.UUIDFilter(field_name="department_id")
    programme = filters.UUIDFilter(field_name="programme_id")
    qualification = filters.UUIDFilter(field_name="qualification_id")
    level = filters.UUIDFilter(field_name="academic_level_id")
    course = filters.UUIDFilter(field_name="course_id")
    year = filters.UUIDFilter(field_name="academic_year_id")
    semester = filters.UUIDFilter(field_name="semester_id")
    exam_type = filters.UUIDFilter(field_name="exam_type_id")

    class Meta:
        model = QuestionPaper
        fields = ["school", "department", "programme", "qualification", "level",
                  "course", "year", "semester", "exam_type"]


class QuestionPaperListView(generics.ListAPIView):
    """Public (authenticated) listing of approved papers with intelligent search."""
    serializer_class = QuestionPaperSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_class = PaperFilter
    search_fields = ["course__title", "course__code", "academic_year__name"]
    ordering_fields = ["created_at", "download_count"]

    def get_queryset(self):
        from django.db.models import Q

        queryset = QuestionPaper.objects.filter(status=QuestionPaper.Status.APPROVED).select_related(
            "school", "department", "course", "academic_year", "semester", "exam_type",
            "qualification", "academic_level"
        )

        # Smart search: search across multiple fields
        search_query = self.request.query_params.get('search', '').strip()
        if search_query:
            # Split search query into words
            words = search_query.split()

            # Build complex OR query across all relevant fields
            q_objects = Q()
            for word in words:
                q_objects |= (
                    Q(course__code__icontains=word) |
                    Q(course__title__icontains=word) |
                    Q(title__icontains=word) |
                    Q(school__name__icontains=word) |
                    Q(department__name__icontains=word) |
                    Q(programme__name__icontains=word) |
                    Q(academic_year__year__icontains=word) |
                    Q(semester__name__icontains=word) |
                    Q(exam_type__name__icontains=word)
                )

            queryset = queryset.filter(q_objects).distinct()

        return queryset


class QuestionPaperSubmitView(APIView):
    """
    POST /api/question-bank/submit/
    Student submits a past question paper.
    File goes to quarantine S3 prefix; triggers async verification.
    """
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        file_obj = request.FILES.get("file")
        if not file_obj:
            return Response({"detail": "No file provided."}, status=400)

        # Validate size
        if file_obj.size > settings.MAX_UPLOAD_SIZE:
            return Response({"detail": "File exceeds 50 MB limit."}, status=400)

        # Validate MIME type
        import magic
        mime = magic.from_buffer(file_obj.read(2048), mime=True)
        file_obj.seek(0)
        if mime not in settings.ALLOWED_DOCUMENT_TYPES:
            return Response({"detail": f"Unsupported file type: {mime}"}, status=415)

        # Create pending paper record
        paper = QuestionPaper.objects.create(
            submitted_by=request.user,
            file_name=file_obj.name,
            file_size=file_obj.size,
            mime_type=mime,
            school_id=request.data.get("school_id") or None,
            department_id=request.data.get("department_id") or None,
            programme_id=request.data.get("programme_id") or None,
            qualification_id=request.data.get("qualification_id") or None,
            academic_level_id=request.data.get("academic_level_id") or None,
            course_id=request.data.get("course_id") or None,
            academic_year_id=request.data.get("academic_year_id") or None,
            semester_id=request.data.get("semester_id") or None,
            exam_type_id=request.data.get("exam_type_id") or None,
            status=QuestionPaper.Status.PENDING,
        )

        # Upload to quarantine prefix on S3
        s3_key = f"quarantine/papers/{paper.id}/{file_obj.name}"
        s3 = boto3.client(
            "s3",
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_S3_REGION,
        )
        s3.upload_fileobj(file_obj, settings.AWS_S3_BUCKET_NAME, s3_key)
        paper.s3_key = s3_key
        paper.save(update_fields=["s3_key"])

        # Trigger async verification
        from apps.document_verification.tasks import verify_document
        verify_document.delay(str(paper.id))

        log_action(request.user, "SUBMIT_PAPER", f"Submitted paper: {paper.id}")
        return Response(
            {"detail": "Paper submitted for review.", "paper_id": str(paper.id)},
            status=status.HTTP_201_CREATED,
        )


class QuestionPaperDownloadView(APIView):
    """GET /api/question-bank/<pk>/download/ — presigned S3 URL."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, pk):
        try:
            paper = QuestionPaper.objects.get(pk=pk, status=QuestionPaper.Status.APPROVED)
        except QuestionPaper.DoesNotExist:
            return Response({"detail": "Not found."}, status=404)

        s3 = boto3.client(
            "s3",
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_S3_REGION,
        )
        url = s3.generate_presigned_url(
            "get_object",
            Params={"Bucket": settings.AWS_S3_BUCKET_NAME, "Key": paper.s3_key},
            ExpiresIn=settings.AWS_S3_PRESIGNED_URL_EXPIRY,
        )
        QuestionPaper.objects.filter(pk=pk).update(download_count=F("download_count") + 1)
        ResourceDownload.objects.create(
            user=request.user,
            resource_type=ResourceDownload.ResourceType.QUESTION,
            resource_id=paper.id,
        )
        return Response({"url": url, "file_name": paper.file_name})


class AdminPaperListView(generics.ListAPIView):
    """Admin view — all papers including pending."""
    serializer_class = QuestionPaperAdminSerializer
    permission_classes = [IsAdminUser]
    filterset_class = PaperFilter
    search_fields = ["course__title", "course__code"]
    ordering_fields = ["created_at", "status"]

    def get_queryset(self):
        status_filter = self.request.query_params.get("status")
        qs = QuestionPaper.objects.select_related(
            "school", "department", "course", "academic_year", "semester",
            "exam_type", "submitted_by", "reviewed_by"
        )
        if status_filter:
            qs = qs.filter(status=status_filter)
        return qs


class AdminPaperApproveView(APIView):
    """PATCH /api/question-bank/admin/<pk>/approve/"""
    permission_classes = [IsAdminUser]

    def patch(self, request, pk):
        try:
            paper = QuestionPaper.objects.get(pk=pk)
        except QuestionPaper.DoesNotExist:
            return Response({"detail": "Not found."}, status=404)

        # Move from quarantine to approved prefix
        if paper.s3_key.startswith("quarantine/"):
            new_key = paper.s3_key.replace("quarantine/", "approved/", 1)
            s3 = boto3.client(
                "s3",
                aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
                aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
                region_name=settings.AWS_S3_REGION,
            )
            s3.copy_object(
                Bucket=settings.AWS_S3_BUCKET_NAME,
                CopySource={"Bucket": settings.AWS_S3_BUCKET_NAME, "Key": paper.s3_key},
                Key=new_key,
            )
            s3.delete_object(Bucket=settings.AWS_S3_BUCKET_NAME, Key=paper.s3_key)
            paper.s3_key = new_key

        paper.status = QuestionPaper.Status.APPROVED
        paper.reviewed_by = request.user
        paper.approved_at = timezone.now()
        paper.admin_notes = request.data.get("admin_notes", "")
        paper.save(update_fields=["status", "reviewed_by", "approved_at", "admin_notes", "s3_key"])

        log_action(request.user, "APPROVE_PAPER", f"Approved paper: {paper.id}")
        return Response({"detail": "Paper approved."})


class AdminPaperRejectView(APIView):
    """PATCH /api/question-bank/admin/<pk>/reject/"""
    permission_classes = [IsAdminUser]

    def patch(self, request, pk):
        try:
            paper = QuestionPaper.objects.get(pk=pk)
        except QuestionPaper.DoesNotExist:
            return Response({"detail": "Not found."}, status=404)

        reason = request.data.get("rejection_reason", "")
        if not reason:
            return Response({"detail": "rejection_reason is required."}, status=400)

        paper.status = QuestionPaper.Status.REJECTED
        paper.reviewed_by = request.user
        paper.rejection_reason = reason
        paper.save(update_fields=["status", "reviewed_by", "rejection_reason"])

        log_action(request.user, "REJECT_PAPER", f"Rejected paper: {paper.id}. Reason: {reason}")
        return Response({"detail": "Paper rejected."})


class ReportPaperView(APIView):
    """POST /api/question-bank/<pk>/report/ — student reports a paper."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        try:
            paper = QuestionPaper.objects.get(pk=pk, status=QuestionPaper.Status.APPROVED)
        except QuestionPaper.DoesNotExist:
            return Response({"detail": "Not found."}, status=404)

        serializer = PaperReportSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(paper=paper, reported_by=request.user)
        return Response({"detail": "Report submitted. Thank you."}, status=201)


class ExaminationTypeListCreateView(generics.ListCreateAPIView):
    queryset = ExaminationType.objects.filter(is_active=True)
    serializer_class = ExaminationTypeSerializer

    def get_permissions(self):
        return [IsAdminUser()] if self.request.method == "POST" else [permissions.AllowAny()]
