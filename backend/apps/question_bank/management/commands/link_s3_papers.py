"""
Management command to scan S3 bucket and create QuestionPaper records for existing PDFs.
Usage: python manage.py link_s3_papers [--dry-run]
"""
import re
import boto3
from django.core.management.base import BaseCommand
from django.conf import settings
from apps.question_bank.models import QuestionPaper
from apps.schools.models import School
from apps.courses.models import Course, AcademicYear


SCHOOL_MAP = {
    'SIT': 'School of Information Technology',
    'SENG': 'School of Engineering',
    'SB': 'School of Business',
    'General_Courses': 'General Courses',
    'SANR': 'School of Agriculture and Natural Resources',
}


class Command(BaseCommand):
    help = 'Scan S3 bucket and create QuestionPaper records for existing PDFs'

    def add_arguments(self, parser):
        parser.add_argument('--dry-run', action='store_true', help='Preview only, no changes')
        parser.add_argument('--prefix', type=str, default='extracted/', help='S3 prefix to scan')

    def handle(self, *args, **options):
        dry_run = options['dry_run']
        prefix = options['prefix']

        region = getattr(settings, 'AWS_S3_REGION_NAME', None) or getattr(settings, 'AWS_S3_REGION', 'us-east-1')
        bucket = getattr(settings, 'AWS_STORAGE_BUCKET_NAME', None) or getattr(settings, 'AWS_S3_BUCKET_NAME', '')

        s3 = boto3.client(
            's3',
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=region,
        )

        self.stdout.write(f'Scanning s3://{bucket}/{prefix} ...')

        paginator = s3.get_paginator('list_objects_v2')
        pages = paginator.paginate(Bucket=bucket, Prefix=prefix)

        created = skipped = errors = 0

        for page in pages:
            for obj in page.get('Contents', []):
                key = obj['Key']
                if not key.lower().endswith('.pdf'):
                    continue

                # Already linked?
                if QuestionPaper.objects.filter(s3_key=key).exists():
                    skipped += 1
                    continue

                # Parse key: extracted/SCHOOL/Level_X/.../filename.pdf
                parts = key.split('/')
                if len(parts) < 4:
                    self.stdout.write(self.style.WARNING(f'  Skipping (bad path): {key}'))
                    errors += 1
                    continue

                school_code = parts[1]
                course_code = None

                # Find the course code part (matches pattern like CS101, AGR202)
                for part in parts[2:]:
                    if re.match(r'^[A-Z]{2,5}\s*\d{3}', part):
                        course_code = re.sub(r'\s+', '', part)[:20]
                        break

                # Fallback: extract from filename
                if not course_code:
                    filename = parts[-1]
                    m = re.match(r'([A-Z]{2,5})\s*[-_]?\s*(\d{3})', filename)
                    if m:
                        course_code = m.group(1) + m.group(2)
                    else:
                        course_code = filename.replace('.pdf', '')[:20]

                filename = parts[-1]
                year_match = re.search(r'(20\d{2})', filename)
                year_str = year_match.group(1) if year_match else None

                school = School.objects.filter(name__icontains=school_code).first()
                if not school:
                    # Try matching by SCHOOL_MAP value
                    mapped_name = SCHOOL_MAP.get(school_code, '')
                    if mapped_name:
                        school = School.objects.filter(name__icontains=mapped_name[:15]).first()
                # Final fallback to avoid null constraint
                if not school:
                    school = School.objects.order_by('order').first()

                course, _ = Course.objects.get_or_create(
                    code=course_code,
                    defaults={
                        'title': course_code,
                        'school': school,
                    }
                )

                academic_year = None
                if year_str:
                    academic_year, _ = AcademicYear.objects.get_or_create(
                        name=year_str,
                        defaults={'is_current': False}
                    )

                if dry_run:
                    self.stdout.write(self.style.WARNING(
                        f'  [DRY RUN] {course_code} ({year_str}) ← {key}'
                    ))
                else:
                    QuestionPaper.objects.create(
                        school=school,
                        course=course,
                        academic_year=academic_year,
                        s3_key=key,
                        file_name=filename,
                        file_size=obj.get('Size', 0),
                        mime_type='application/pdf',
                        status='approved',
                    )
                    self.stdout.write(self.style.SUCCESS(
                        f'  ✓ {course_code} ({year_str}) ← {key}'
                    ))

                created += 1

        self.stdout.write('\n' + '=' * 60)
        action = 'Would create' if dry_run else 'Created'
        self.stdout.write(self.style.SUCCESS(f'{action}: {created} papers'))
        self.stdout.write(self.style.WARNING(f'Already existed (skipped): {skipped}'))
        if errors:
            self.stdout.write(self.style.ERROR(f'Errors: {errors}'))
        self.stdout.write('=' * 60)
