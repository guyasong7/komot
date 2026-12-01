"""
Management command to link existing S3 files to QuestionPaper document field.
Usage: python manage.py link_s3_papers
"""
from django.core.management.base import BaseCommand
from django.core.files.base import ContentFile
from apps.question_bank.models import QuestionPaper
import boto3
from django.conf import settings


class Command(BaseCommand):
    help = 'Link existing S3 files to QuestionPaper document field'

    def add_arguments(self, parser):
        parser.add_argument(
            '--dry-run',
            action='store_true',
            help='Show what would be done without making changes',
        )

    def handle(self, *args, **options):
        dry_run = options['dry_run']

        # Initialize S3 client
        s3_client = boto3.client(
            's3',
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_S3_REGION_NAME
        )
        bucket_name = settings.AWS_STORAGE_BUCKET_NAME

        self.stdout.write(self.style.SUCCESS(f'Connecting to S3 bucket: {bucket_name}'))

        # Get all papers with s3_key but no document
        papers = QuestionPaper.objects.filter(s3_key__isnull=False).exclude(s3_key='')
        total = papers.count()

        if total == 0:
            self.stdout.write(self.style.WARNING('No papers found with s3_key'))
            return

        self.stdout.write(f'Found {total} papers to process')

        linked_count = 0
        error_count = 0

        for paper in papers:
            try:
                # Check if file exists in S3
                try:
                    s3_client.head_object(Bucket=bucket_name, Key=paper.s3_key)
                except s3_client.exceptions.ClientError as e:
                    if e.response['Error']['Code'] == '404':
                        self.stdout.write(
                            self.style.ERROR(f'File not found in S3: {paper.s3_key}')
                        )
                        error_count += 1
                        continue
                    raise

                if dry_run:
                    self.stdout.write(
                        self.style.WARNING(
                            f'[DRY RUN] Would link: {paper.s3_key} → Paper {paper.id}'
                        )
                    )
                else:
                    # Set the document field to reference the existing S3 key
                    paper.document.name = paper.s3_key
                    paper.save(update_fields=['document'])

                    self.stdout.write(
                        self.style.SUCCESS(
                            f'✓ Linked: {paper.s3_key} → Paper {paper.id}'
                        )
                    )

                linked_count += 1

            except Exception as e:
                self.stdout.write(
                    self.style.ERROR(
                        f'Error processing paper {paper.id} ({paper.s3_key}): {str(e)}'
                    )
                )
                error_count += 1

        # Summary
        self.stdout.write('\n' + '='*60)
        if dry_run:
            self.stdout.write(self.style.SUCCESS(f'DRY RUN COMPLETE'))
            self.stdout.write(f'Would link {linked_count} papers')
        else:
            self.stdout.write(self.style.SUCCESS(f'MIGRATION COMPLETE'))
            self.stdout.write(self.style.SUCCESS(f'Successfully linked: {linked_count} papers'))

        if error_count > 0:
            self.stdout.write(self.style.ERROR(f'Errors: {error_count} papers'))

        self.stdout.write('='*60)
