"""
Celery task: multi-stage document verification pipeline.

Stages:
  1. Download from S3 quarantine
  2. SHA-256 exact duplicate check
  3. OCR extraction (PyMuPDF + Tesseract)
  4. CUIB institution identification
  5. Image hash similarity (imagehash)
  6. Text similarity (RapidFuzz)
  7. Update verification result + paper status
"""
import hashlib
import io
import logging
import re

from celery import shared_task
from django.utils import timezone

logger = logging.getLogger("komot")

# CUIB identification signals — multiple signals required for high confidence
CUIB_SIGNALS = [
    r"catholic\s+university\s+institute\s+of\s+buea",
    r"\bCUIB\b",
    r"buea\b",
    r"school\s+of\s+(engineering|business|law|agriculture|health|journalism|information\s+technology|arts)",
    r"HND\s+[12]|level\s+[1-4]00|bsc|btech",
    r"(?:first|second)\s+semester",
    r"(?:end\s+of\s+semester|examination|resit)",
]


def _compute_sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def _run_ocr(file_bytes: bytes, mime_type: str) -> str:
    """Extract text from PDF or image. Returns raw string."""
    try:
        if mime_type == "application/pdf":
            try:
                import fitz
                doc = fitz.open(stream=file_bytes, filetype="pdf")
                text = "".join(page.get_text() for page in doc)
                if text.strip():
                    return text
                # Scanned PDF — render first page
                from PIL import Image
                import pytesseract
                pix = doc[0].get_pixmap(dpi=200)
                img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
                return pytesseract.image_to_string(img)
            except ImportError:
                pass

        from PIL import Image
        import pytesseract
        img = Image.open(io.BytesIO(file_bytes))
        return pytesseract.image_to_string(img)

    except Exception as exc:
        logger.warning("OCR extraction failed: %s", exc)
        return ""


def _score_cuib(text: str) -> tuple[float, list[str]]:
    """Return (confidence 0-1, list of matched signals)."""
    matched = []
    for pattern in CUIB_SIGNALS:
        if re.search(pattern, text, re.IGNORECASE):
            matched.append(pattern)
    confidence = min(1.0, len(matched) / 3.0)  # 3+ signals = full confidence
    return confidence, matched


def _image_hash(file_bytes: bytes, mime_type: str):
    """Return perceptual hash or None if imagehash unavailable."""
    try:
        import imagehash
        from PIL import Image

        if mime_type == "application/pdf":
            try:
                import fitz
                doc = fitz.open(stream=file_bytes, filetype="pdf")
                pix = doc[0].get_pixmap(dpi=100)
                img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
            except Exception:
                return None
        else:
            img = Image.open(io.BytesIO(file_bytes))

        return str(imagehash.phash(img))
    except Exception:
        return None


def _text_similarity(new_text: str, existing_text: str) -> float:
    """Return 0-100 similarity score using RapidFuzz."""
    try:
        from rapidfuzz import fuzz
        return fuzz.token_set_ratio(new_text, existing_text)
    except Exception:
        return 0.0


@shared_task(bind=True, max_retries=2)
def verify_document(self, paper_id: str):
    """Full verification pipeline for a submitted question paper."""
    from apps.question_bank.models import QuestionPaper
    from .models import DocumentVerificationResult, DuplicateMatch
    import boto3
    from django.conf import settings

    try:
        paper = QuestionPaper.objects.get(id=paper_id)
    except QuestionPaper.DoesNotExist:
        logger.error("Paper %s not found for verification", paper_id)
        return

    result, _ = DocumentVerificationResult.objects.get_or_create(paper_id=paper.id)
    result.status = DocumentVerificationResult.Status.PENDING
    result.save(update_fields=["status"])

    flags = []
    errors = []

    try:
        # 1. Download file
        s3 = boto3.client(
            "s3",
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_S3_REGION,
        )
        response = s3.get_object(Bucket=settings.AWS_S3_BUCKET_NAME, Key=paper.s3_key)
        file_bytes = response["Body"].read()

        # 2. SHA-256 exact duplicate check
        sha256 = _compute_sha256(file_bytes)
        paper.sha256 = sha256
        paper.save(update_fields=["sha256"])

        existing_exact = QuestionPaper.objects.filter(sha256=sha256).exclude(id=paper.id).first()
        if existing_exact:
            DuplicateMatch.objects.create(
                paper_id=paper.id,
                matched_paper_id=existing_exact.id,
                match_type="sha256",
                similarity_score=1.0,
            )
            result.sha256_duplicate_id = existing_exact.id
            flags.append("Exact duplicate detected (SHA-256 match).")

        # 3. OCR extraction
        raw_text = _run_ocr(file_bytes, paper.mime_type)
        result.raw_text = raw_text

        if not raw_text.strip():
            errors.append("OCR returned no text.")
            result.status = DocumentVerificationResult.Status.INCOMPLETE_OCR
        else:
            # Extract metadata from text
            course_match = re.search(r"(?:course|unit)[:\s]+([A-Za-z\s&]+)", raw_text, re.IGNORECASE)
            code_match = re.search(r"\b([A-Z]{2,4}\s?\d{3,4})\b", raw_text)
            dept_match = re.search(r"(?:department)[:\s]+([A-Za-z\s]+)", raw_text, re.IGNORECASE)
            year_match = re.search(r"(20\d{2})", raw_text)
            sem_match = re.search(r"(first|second|third)\s+semester", raw_text, re.IGNORECASE)

            result.extracted_course_title = (course_match.group(1).strip()[:300] if course_match else "")
            result.extracted_course_code = (code_match.group(1).strip()[:50] if code_match else "")
            result.extracted_department = (dept_match.group(1).strip()[:200] if dept_match else "")
            result.extracted_year = (year_match.group(1) if year_match else "")
            result.extracted_semester = (sem_match.group(0).strip() if sem_match else "")

            # 4. CUIB identification
            cuib_confidence, cuib_signals = _score_cuib(raw_text)
            result.cuib_confidence = cuib_confidence
            result.cuib_signals = cuib_signals
            if cuib_confidence < 0.3:
                flags.append("CUIB institution not clearly identified in document text.")

            # 5. Image hash similarity
            img_hash = _image_hash(file_bytes, paper.mime_type)
            if img_hash:
                # Compare against all approved/pending papers
                # Stored as sha256 field for now; image hash stored in flags
                flags_text = f"image_hash:{img_hash}"
                # Check if any existing paper has the same hash in their flags
                similar = QuestionPaper.objects.exclude(id=paper.id).filter(
                    admin_notes__icontains=img_hash
                ).first()
                if similar:
                    DuplicateMatch.objects.create(
                        paper_id=paper.id,
                        matched_paper_id=similar.id,
                        match_type="image_hash",
                        similarity_score=0.95,
                    )
                    flags.append(f"Visually similar to existing paper (image hash match).")
                # Store hash in admin_notes for future comparisons
                paper.admin_notes = (paper.admin_notes or "") + f"\n{flags_text}"
                paper.save(update_fields=["admin_notes"])

            # 6. Text similarity against recent papers (sample up to 100)
            if raw_text.strip():
                recent_papers = QuestionPaper.objects.exclude(id=paper.id).order_by("-created_at")[:100]
                for existing in recent_papers:
                    existing_result = DocumentVerificationResult.objects.filter(
                        paper_id=existing.id
                    ).first()
                    if existing_result and existing_result.raw_text:
                        score = _text_similarity(raw_text, existing_result.raw_text)
                        if score > 85:
                            DuplicateMatch.objects.create(
                                paper_id=paper.id,
                                matched_paper_id=existing.id,
                                match_type="text_similarity",
                                similarity_score=score / 100,
                            )
                            result.text_similarity_score = score / 100
                            result.text_duplicate_id = existing.id
                            flags.append(
                                f"High text similarity ({score:.0f}%) with existing paper. "
                                "Review before approving."
                            )
                            break

        # 7. Determine final status
        result.flags = flags
        result.processing_errors = errors

        duplicate_matches = DuplicateMatch.objects.filter(paper_id=paper.id)
        if duplicate_matches.filter(match_type="sha256").exists():
            result.status = DocumentVerificationResult.Status.POSSIBLE_DUPLICATE
            paper.status = QuestionPaper.Status.FLAGGED
        elif flags:
            result.status = DocumentVerificationResult.Status.NEEDS_REVIEW
        elif errors:
            result.status = DocumentVerificationResult.Status.INCOMPLETE_OCR
        else:
            result.status = DocumentVerificationResult.Status.PASSED

        result.save()
        paper.save(update_fields=["status"])

    except Exception as exc:
        logger.error("Verification for paper %s failed: %s", paper_id, exc)
        result.processing_errors = [str(exc)]
        result.status = DocumentVerificationResult.Status.NEEDS_REVIEW
        result.save(update_fields=["processing_errors", "status"])
        raise self.retry(exc=exc, countdown=60)
