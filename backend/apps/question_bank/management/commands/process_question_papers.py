"""
Django management command to process question papers from local folder.
Extracts course codes, uploads to S3, and creates database records.
"""
import os
import re
import boto3
from pathlib import Path
from datetime import datetime
from django.core.management.base import BaseCommand
from django.db import transaction
from django.conf import settings
from apps.question_bank.models import QuestionPaper, ExaminationType
from apps.courses.models import Course, AcademicYear, Semester
from apps.schools.models import School, Department, Programme


class Command(BaseCommand):
    help = 'Process question papers from /home/reconraven/Documents/projects/questions folder'

    def __init__(self):
        super().__init__()
        self.s3_client = boto3.client(
            's3',
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_S3_REGION
        )
        self.bucket_name = settings.AWS_S3_BUCKET_NAME
        self.base_path = None  # Will be set in handle()

        # Course code patterns
        self.course_patterns = [
            r'([A-Z]{2,4})\s*[-_]?\s*(\d{3,4})',  # CS-101, CSC101, MATH 201
            r'([A-Z]{2,4})(\d{3,4})',              # CS101, CSC201
            r'([A-Z]+)\s+(\d{3,4})',               # CS 101, MATH 201
        ]

        # Year patterns
        self.year_patterns = [
            r'20\d{2}[-/]20?\d{2}',  # 2023-2024, 2023/24
            r'20\d{2}',              # 2023
        ]

        # Semester patterns
        self.semester_patterns = [
            r'(?:first|1st|semester\s*1|sem\s*1)',
            r'(?:second|2nd|semester\s*2|sem\s*2)',
        ]

    def add_arguments(self, parser):
        parser.add_argument(
            '--dry-run',
            action='store_true',
            help='Simulate processing without uploading or saving to database',
        )
        parser.add_argument(
            '--path',
            type=str,
            default='/home/reconraven/Documents/projects/komot/Questions/extracted',
            help='Path to the folder containing question papers',
        )

    def handle(self, *args, **options):
        dry_run = options['dry_run']
        self.base_path = Path(options['path'])

        if dry_run:
            self.stdout.write(self.style.WARNING('DRY RUN MODE - No changes will be made'))

        # Find all PDF files
        pdf_files = list(self.base_path.rglob('*.pdf')) + list(self.base_path.rglob('*.PDF'))

        if not pdf_files:
            self.stdout.write(self.style.WARNING(f'No PDF files found in {self.base_path}'))
            return

        self.stdout.write(f'Found {len(pdf_files)} PDF files')

        processed = 0
        skipped = 0
        errors = 0

        for pdf_file in pdf_files:
            try:
                self.stdout.write(f'\nProcessing: {pdf_file.name}')

                # Parse metadata from filename and folder structure
                metadata = self.parse_metadata(pdf_file)

                if not metadata:
                    self.stdout.write(self.style.ERROR(f'  ✗ Could not parse metadata'))
                    skipped += 1
                    continue

                self.stdout.write(f"  School: {metadata['school']}")
                self.stdout.write(f"  Level: {metadata['level']}")
                self.stdout.write(f"  Course: {metadata['course_code']} - {metadata['course_title']}")
                self.stdout.write(f"  Year: {metadata.get('year', 'Unknown')}")
                self.stdout.write(f"  Semester: {metadata.get('semester', 'Unknown')}")

                if not dry_run:
                    # Upload to S3
                    s3_key = self.upload_to_s3(pdf_file, metadata)

                    # Create database records
                    self.create_database_record(pdf_file, metadata, s3_key)

                    self.stdout.write(self.style.SUCCESS(f'  ✓ Uploaded and saved'))
                else:
                    self.stdout.write(self.style.WARNING(f'  → Would upload to S3 and save to DB'))

                processed += 1

            except Exception as e:
                self.stdout.write(self.style.ERROR(f'  ✗ Error: {str(e)}'))
                errors += 1

        # Summary
        self.stdout.write('\n' + '='*60)
        self.stdout.write(self.style.SUCCESS(f'Processed: {processed}'))
        self.stdout.write(self.style.WARNING(f'Skipped: {skipped}'))
        self.stdout.write(self.style.ERROR(f'Errors: {errors}'))
        self.stdout.write('='*60)

    def parse_metadata(self, pdf_path):
        """Extract metadata from filename and folder structure."""
        filename = pdf_path.stem
        parts = pdf_path.parts

        # Extract school from folder structure
        school_map = {
            'SIT': 'School of Information Technology',
            'SENG': 'School of Engineering',
            'SB': 'School of Business',
            'General_Courses': 'General Courses',
        }

        school_code = None
        for part in parts:
            if part in school_map:
                school_code = part
                break

        if not school_code:
            return None

        # Extract level from folder structure
        level = None
        for part in parts:
            if 'Level_' in part:
                level = part.replace('Level_', '').replace('level_', '')
                break

        # Extract course code
        course_code = None
        course_prefix = None
        course_number = None

        for pattern in self.course_patterns:
            match = re.search(pattern, filename, re.IGNORECASE)
            if match:
                course_prefix = match.group(1).upper()
                course_number = match.group(2)
                course_code = f"{course_prefix}{course_number}"
                break

        if not course_code:
            # Try to extract from filename manually
            # Look for patterns like "Programming" -> "PROG101"
            course_code = self.guess_course_code(filename)

        # Extract academic year
        year = None
        for pattern in self.year_patterns:
            match = re.search(pattern, filename)
            if match:
                year = match.group(0)
                break

        # Extract semester
        semester = None
        for i, pattern in enumerate(self.semester_patterns, 1):
            if re.search(pattern, filename, re.IGNORECASE):
                semester = f"Semester {i}"
                break

        # Clean up course title
        course_title = self.extract_course_title(filename, course_code)

        return {
            'school': school_map[school_code],
            'school_code': school_code,
            'level': level or '1',
            'course_code': course_code or 'UNKNOWN',
            'course_prefix': course_prefix or course_code[:3] if course_code else 'UNK',
            'course_number': course_number or '000',
            'course_title': course_title or filename,
            'year': year,
            'semester': semester,
            'original_filename': pdf_path.name,
        }

    def guess_course_code(self, filename):
        """Intelligent course code guessing from filename."""
        # Common course keywords to codes
        keyword_map = {
            'programming': 'PROG',
            'database': 'DB',
            'web': 'WEB',
            'network': 'NET',
            'algorithm': 'ALG',
            'software': 'SE',
            'computer': 'CS',
            'math': 'MATH',
            'statistics': 'STAT',
            'physics': 'PHY',
            'chemistry': 'CHEM',
            'biology': 'BIO',
            'business': 'BUS',
            'management': 'MGT',
            'accounting': 'ACC',
            'finance': 'FIN',
            'marketing': 'MKT',
            'economics': 'ECON',
            'engineering': 'ENG',
            'electrical': 'EEE',
            'mechanical': 'MEE',
            'civil': 'CVE',
        }

        filename_lower = filename.lower()
        for keyword, code in keyword_map.items():
            if keyword in filename_lower:
                # Try to find a number
                num_match = re.search(r'\d{3,4}', filename)
                if num_match:
                    return f"{code}{num_match.group(0)}"
                return f"{code}101"

        return None

    def extract_course_title(self, filename, course_code):
        """Extract clean course title from filename."""
        # Remove course code
        title = filename
        if course_code:
            title = re.sub(rf'{course_code}', '', title, flags=re.IGNORECASE)

        # Remove common patterns
        title = re.sub(r'20\d{2}[-/]20?\d{2}', '', title)  # Years
        title = re.sub(r'semester\s*\d', '', title, flags=re.IGNORECASE)
        title = re.sub(r'sem\s*\d', '', title, flags=re.IGNORECASE)
        title = re.sub(r'level\s*\d', '', title, flags=re.IGNORECASE)
        title = re.sub(r'exam', '', title, flags=re.IGNORECASE)
        title = re.sub(r'resit', '', title, flags=re.IGNORECASE)
        title = re.sub(r'[_-]+', ' ', title)

        # Clean up whitespace
        title = ' '.join(title.split())
        title = title.strip()

        # Capitalize properly
        title = title.title()

        return title if title else None

    def upload_to_s3(self, pdf_path, metadata):
        """Upload PDF to S3 and return the key."""
        # Generate S3 key: approved/school/level/course_code/filename
        s3_key = f"approved/{metadata['school_code']}/Level_{metadata['level']}/{metadata['course_code']}/{pdf_path.name}"

        # Upload file
        with open(pdf_path, 'rb') as f:
            self.s3_client.put_object(
                Bucket=self.bucket_name,
                Key=s3_key,
                Body=f,
                ContentType='application/pdf',
                Metadata={
                    'school': metadata['school'],
                    'level': metadata['level'],
                    'course_code': metadata['course_code'],
                    'course_title': metadata['course_title'],
                }
            )

        return s3_key

    @transaction.atomic
    def create_database_record(self, pdf_path, metadata, s3_key):
        """Create or update database records."""
        # Get or create school
        school = School.objects.filter(name__icontains=metadata['school_code']).first()
        if not school:
            self.stdout.write(self.style.WARNING(f"  ⚠ School not found: {metadata['school']}"))
            return

        # Get or create course
        course, created = Course.objects.get_or_create(
            code=metadata['course_code'],
            defaults={
                'title': metadata['course_title'],
                'school': school,
            }
        )

        if created:
            self.stdout.write(f"  → Created new course: {course.code} - {course.title}")

        # Get academic year
        academic_year = None
        if metadata.get('year'):
            academic_year = AcademicYear.objects.filter(
                year__icontains=metadata['year'][:4]
            ).first()

        # Get semester
        semester = None
        if metadata.get('semester'):
            semester = Semester.objects.filter(
                name__icontains=metadata['semester']
            ).first()

        # Get examination type (default to Normal)
        exam_type = ExaminationType.objects.filter(name='Normal Examination').first()

        # Create question paper record
        paper, created = QuestionPaper.objects.get_or_create(
            course=course,
            s3_key=s3_key,
            defaults={
                'title': f"{course.code} - {course.title}",
                'school': school,
                'academic_year': academic_year,
                'semester': semester,
                'examination_type': exam_type,
                'file_size': pdf_path.stat().st_size,
                'uploaded_by': None,  # System upload
                'approval_status': 'approved',
                'approved_by': None,
                'approved_at': datetime.now(),
            }
        )

        if created:
            self.stdout.write(f"  → Created question paper record")
        else:
            self.stdout.write(f"  → Question paper already exists")
