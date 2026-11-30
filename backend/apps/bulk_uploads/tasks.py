"""
Celery task: process a bulk upload batch.
Iterates through BulkUploadItems, creates QuestionPaper records,
runs verification pipeline on each.
"""
import csv
import io
import logging

from celery import shared_task
from django.utils import timezone

logger = logging.getLogger("komot")


def _match_school(name: str):
    from apps.schools.models import School
    return School.objects.filter(name__icontains=name.strip()).first()


def _match_department(name: str, school=None):
    from apps.schools.models import Department
    qs = Department.objects.filter(name__icontains=name.strip())
    if school:
        qs = qs.filter(school=school)
    return qs.first()


def _match_course(code: str, title: str, school=None):
    from apps.courses.models import Course
    qs = Course.objects.all()
    if code:
        qs = qs.filter(code__iexact=code.strip())
    elif title:
        qs = qs.filter(title__icontains=title.strip())
    if school:
        qs = qs.filter(school=school)
    return qs.first()


def _match_year(name: str):
    from apps.courses.models import AcademicYear
    return AcademicYear.objects.filter(name__iexact=name.strip()).first()


def _match_exam_type(name: str):
    from apps.question_bank.models import ExaminationType
    return ExaminationType.objects.filter(name__icontains=name.strip()).first()


@shared_task(bind=True, max_retries=1)
def process_bulk_batch(self, batch_id: str):
    """Process every item in a BulkUploadBatch."""
    from apps.bulk_uploads.models import BulkUploadBatch, BulkUploadItem
    from apps.question_bank.models import QuestionPaper
    from apps.document_verification.tasks import verify_document

    try:
        batch = BulkUploadBatch.objects.get(id=batch_id)
    except BulkUploadBatch.DoesNotExist:
        logger.error("Batch %s not found", batch_id)
        return

    batch.status = BulkUploadBatch.Status.PROCESSING
    batch.save(update_fields=["status"])

    items = batch.items.filter(status=BulkUploadItem.Status.UPLOADED)

    for item in items:
        item.status = BulkUploadItem.Status.PROCESSING
        item.save(update_fields=["status"])

        try:
            meta_errors = []
            school = _match_school(item.school_name) if item.school_name else None
            if item.school_name and not school:
                meta_errors.append(f"School not found: {item.school_name}")

            department = _match_department(item.department_name, school) if item.department_name else None
            course = _match_course(item.course_code, item.course_title, school)
            if (item.course_code or item.course_title) and not course:
                meta_errors.append(f"Course not found: {item.course_code or item.course_title}")

            academic_year = _match_year(item.academic_year) if item.academic_year else None
            if item.academic_year and not academic_year:
                meta_errors.append(f"Academic year not found: {item.academic_year}")

            exam_type = _match_exam_type(item.exam_type) if item.exam_type else None

            paper = QuestionPaper.objects.create(
                school=school,
                department=department,
                course=course,
                academic_year=academic_year,
                exam_type=exam_type,
                s3_key=item.s3_key,
                file_name=item.file_name,
                status=QuestionPaper.Status.PENDING,
                submitted_by=batch.uploaded_by,
            )

            item.paper_id = paper.id
            item.metadata_errors = meta_errors
            item.status = BulkUploadItem.Status.VERIFIED
            item.save(update_fields=["paper_id", "metadata_errors", "status"])

            # Trigger verification for each paper
            verify_document.delay(str(paper.id))

        except Exception as exc:
            logger.error("BulkUploadItem %s failed: %s", item.id, exc)
            item.status = BulkUploadItem.Status.FAILED
            item.error_message = str(exc)
            item.save(update_fields=["status", "error_message"])
            batch.failed_count += 1

        batch.processed_count += 1
        batch.save(update_fields=["processed_count", "failed_count"])

    batch.status = BulkUploadBatch.Status.REVIEW
    batch.save(update_fields=["status"])
    logger.info("Batch %s processing complete — awaiting admin review", batch_id)
