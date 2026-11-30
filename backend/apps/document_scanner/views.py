import boto3
from django.conf import settings
from rest_framework import generics, permissions, status
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import ReceiptScan
from .serializers import ReceiptScanSerializer
from .tasks import process_receipt_scan


class ScanReceiptView(APIView):
    """
    POST /api/scanner/scan/
    Upload a receipt for OCR processing.
    Receipt is stored in a private S3 prefix, never publicly accessible.
    """
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        file_obj = request.FILES.get("file")
        if not file_obj:
            return Response({"detail": "No file provided."}, status=400)

        if file_obj.size > settings.MAX_UPLOAD_SIZE:
            return Response({"detail": "File exceeds 50 MB limit."}, status=400)

        # Validate MIME via file content (not extension)
        try:
            import magic
            mime = magic.from_buffer(file_obj.read(2048), mime=True)
            file_obj.seek(0)
        except Exception:
            mime = file_obj.content_type or "application/octet-stream"

        if mime not in settings.ALLOWED_DOCUMENT_TYPES:
            return Response({"detail": f"Unsupported file type: {mime}"}, status=415)

        # Store under private/receipts/<user_id>/ prefix — never public
        s3_key = f"private/receipts/{request.user.id}/{file_obj.name}"
        s3 = boto3.client(
            "s3",
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_S3_REGION,
        )
        s3.upload_fileobj(file_obj, settings.AWS_S3_BUCKET_NAME, s3_key)

        scan = ReceiptScan.objects.create(
            user=request.user,
            s3_key=s3_key,
            file_name=file_obj.name,
            file_size=file_obj.size,
            mime_type=mime,
            status=ReceiptScan.Status.PENDING,
        )

        process_receipt_scan.delay(str(scan.id))

        return Response(
            {"scan_id": str(scan.id), "status": scan.status},
            status=status.HTTP_201_CREATED,
        )


class ScanStatusView(generics.RetrieveAPIView):
    """GET /api/scanner/scans/<pk>/ — poll scan results (own scans only)."""
    serializer_class = ReceiptScanSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Users can only see their own scans
        return ReceiptScan.objects.filter(user=self.request.user, deleted_at__isnull=True)


class ScanListView(generics.ListAPIView):
    """GET /api/scanner/scans/ — list own scans."""
    serializer_class = ReceiptScanSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ReceiptScan.objects.filter(user=self.request.user, deleted_at__isnull=True)
