import csv
import io
import boto3
from django.conf import settings
from rest_framework import generics, permissions, status
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsAdminUser
from apps.audit_logs.utils import log_action
from .models import BulkUploadBatch, BulkUploadItem
from .serializers import BulkUploadBatchSerializer
from .tasks import process_bulk_batch


class BulkUploadCreateView(APIView):
    """
    POST /api/bulk-uploads/
    Admin uploads multiple PDFs + optional CSV metadata file.
    """
    permission_classes = [IsAdminUser]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        files = request.FILES.getlist("files")
        metadata_file = request.FILES.get("metadata")
        label = request.data.get("label", "")

        if not files:
            return Response({"detail": "No files provided."}, status=400)

        # Parse metadata CSV if provided
        metadata_map = {}
        if metadata_file:
            try:
                content = metadata_file.read().decode("utf-8")
                reader = csv.DictReader(io.StringIO(content))
                for row in reader:
                    fname = row.get("filename", "").strip()
                    if fname:
                        metadata_map[fname] = row
            except Exception as exc:
                return Response({"detail": f"Could not parse metadata file: {exc}"}, status=400)

        s3 = boto3.client(
            "s3",
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_S3_REGION,
        )

        batch = BulkUploadBatch.objects.create(
            uploaded_by=request.user,
            label=label,
            total_files=len(files),
            metadata_file_name=metadata_file.name if metadata_file else "",
        )

        items = []
        errors = []
        for f in files:
            if f.size > settings.MAX_UPLOAD_SIZE:
                errors.append({"file": f.name, "error": "File exceeds 50 MB limit."})
                continue

            s3_key = f"quarantine/bulk/{batch.id}/{f.name}"
            try:
                s3.upload_fileobj(f, settings.AWS_S3_BUCKET_NAME, s3_key)
            except Exception as exc:
                errors.append({"file": f.name, "error": str(exc)})
                continue

            meta = metadata_map.get(f.name, {})
            item = BulkUploadItem(
                batch=batch,
                file_name=f.name,
                s3_key=s3_key,
                school_name=meta.get("school", ""),
                department_name=meta.get("department", ""),
                programme_name=meta.get("programme", ""),
                qualification_name=meta.get("qualification", ""),
                level_name=meta.get("level", ""),
                course_code=meta.get("course_code", ""),
                course_title=meta.get("course_title", ""),
                academic_year=meta.get("academic_year", ""),
                semester=meta.get("semester", ""),
                exam_type=meta.get("examination_type", ""),
                status=BulkUploadItem.Status.UPLOADED,
            )
            items.append(item)

        BulkUploadItem.objects.bulk_create(items)
        batch.total_files = len(items)
        batch.errors = errors
        batch.save(update_fields=["total_files", "errors"])

        # Kick off async processing
        process_bulk_batch.delay(str(batch.id))

        log_action(request.user, "BULK_UPLOAD", f"Batch {batch.id}: {len(items)} files queued")
        return Response(
            BulkUploadBatchSerializer(batch).data,
            status=status.HTTP_201_CREATED,
        )


class BulkUploadBatchListView(generics.ListAPIView):
    serializer_class = BulkUploadBatchSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        return BulkUploadBatch.objects.select_related("uploaded_by").prefetch_related("items")


class BulkUploadBatchDetailView(generics.RetrieveAPIView):
    queryset = BulkUploadBatch.objects.prefetch_related("items")
    serializer_class = BulkUploadBatchSerializer
    permission_classes = [IsAdminUser]
