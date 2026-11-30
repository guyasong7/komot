"""
Celery task: OCR processing for receipt scans.
Runs asynchronously so the upload endpoint returns immediately.
"""
import io
import logging
import re
from celery import shared_task
from django.utils import timezone

logger = logging.getLogger("komot")

RECEIPT_FIELD_PATTERNS = {
    "student_name": [
        r"(?:name|student name|nom)[:\s]+([A-Za-z\s]+)",
    ],
    "matricule": [
        r"(?:matricule|matric|id)[:\s]+([A-Z0-9\-/]+)",
    ],
    "amount": [
        r"(?:amount|montant|total)[:\s]+([0-9,\.]+(?:\s*(?:FCFA|XAF|CFA))?)",
        r"([0-9,\.]+\s*(?:FCFA|XAF|CFA))",
    ],
    "transaction_reference": [
        r"(?:reference|ref|transaction\s*(?:id|no|number))[:\s]+([A-Z0-9\-/]+)",
    ],
    "payment_date": [
        r"(?:date)[:\s]+(\d{1,2}[/\-\.]\d{1,2}[/\-\.]\d{2,4})",
        r"(\d{1,2}[/\-\.]\d{1,2}[/\-\.]\d{2,4})",
    ],
    "payment_institution": [
        r"(?:bank|banque|institution|mtn|orange|express union)[:\s]*(.*?)(?:\n|$)",
    ],
}


def _extract_fields_from_text(text: str) -> list[dict]:
    """Apply regex patterns to extract structured fields from raw OCR text."""
    fields = []
    text_lower = text.lower()

    for field_name, patterns in RECEIPT_FIELD_PATTERNS.items():
        found = False
        for pattern in patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                value = match.group(1).strip()
                if value:
                    fields.append({
                        "field_name": field_name,
                        "field_value": value,
                        "confidence": 0.8,
                        "is_uncertain": False,
                    })
                    found = True
                    break
        if not found:
            # Record field as uncertain/missing
            fields.append({
                "field_name": field_name,
                "field_value": "",
                "confidence": 0.0,
                "is_uncertain": True,
            })

    return fields


@shared_task(bind=True, max_retries=2)
def process_receipt_scan(self, scan_id: str):
    """
    Download receipt from S3, run OCR, extract fields, save results.
    Requires tesseract and pytesseract to be installed on the worker.
    """
    from apps.document_scanner.models import ReceiptScan, ExtractedField
    import boto3
    from django.conf import settings

    try:
        scan = ReceiptScan.objects.get(id=scan_id)
    except ReceiptScan.DoesNotExist:
        logger.error("ReceiptScan %s not found", scan_id)
        return

    scan.status = ReceiptScan.Status.PROCESSING
    scan.save(update_fields=["status"])

    try:
        # Download from S3
        s3 = boto3.client(
            "s3",
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_S3_REGION,
        )
        response = s3.get_object(Bucket=settings.AWS_S3_BUCKET_NAME, Key=scan.s3_key)
        file_bytes = response["Body"].read()

        # Run OCR
        try:
            import pytesseract
            from PIL import Image

            if scan.mime_type == "application/pdf":
                try:
                    import fitz  # PyMuPDF
                    doc = fitz.open(stream=file_bytes, filetype="pdf")
                    raw_text = ""
                    for page in doc:
                        raw_text += page.get_text()
                    if not raw_text.strip():
                        # Scanned PDF — render first page and OCR
                        pix = doc[0].get_pixmap(dpi=200)
                        img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
                        raw_text = pytesseract.image_to_string(img)
                except ImportError:
                    img = Image.open(io.BytesIO(file_bytes))
                    raw_text = pytesseract.image_to_string(img)
            else:
                img = Image.open(io.BytesIO(file_bytes))
                raw_text = pytesseract.image_to_string(img)

            scan.raw_text = raw_text
            scan.ocr_confidence = 0.75  # Placeholder; per-word confidence needs Tesseract data

        except ImportError:
            logger.warning("pytesseract/PIL not installed — storing raw bytes as text placeholder")
            scan.raw_text = "[OCR not available on this worker]"
            scan.ocr_confidence = 0.0

        # Extract fields
        fields = _extract_fields_from_text(scan.raw_text)
        ExtractedField.objects.filter(scan=scan).delete()
        ExtractedField.objects.bulk_create([
            ExtractedField(scan=scan, **f) for f in fields
        ])

        scan.status = ReceiptScan.Status.DONE
        scan.processed_at = timezone.now()
        scan.save(update_fields=["raw_text", "ocr_confidence", "status", "processed_at"])

    except Exception as exc:
        logger.error("Receipt scan %s failed: %s", scan_id, exc)
        scan.status = ReceiptScan.Status.FAILED
        scan.error_message = str(exc)
        scan.save(update_fields=["status", "error_message"])
        raise self.retry(exc=exc, countdown=30)
