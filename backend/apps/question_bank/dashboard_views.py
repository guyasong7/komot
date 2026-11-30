from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from django.db.models import Count
from datetime import datetime, timedelta
import boto3
from django.conf import settings
from apps.question_bank.models import QuestionPaper


class DashboardStatsView(APIView):
    """
    GET /api/question-bank/dashboard/stats/
    Returns dashboard overview statistics with S3 preview URLs.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user

        # S3 client for generating presigned URLs
        s3_client = boto3.client(
            's3',
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_S3_REGION
        )

        # Get recently added papers (last 30 days or just latest 6)
        thirty_days_ago = datetime.now() - timedelta(days=30)
        recent_papers = QuestionPaper.objects.filter(
            status='approved',
        ).select_related('course', 'academic_year', 'school').order_by('-created_at')[:6]

        # Get most downloaded papers
        popular_papers = QuestionPaper.objects.filter(
            status='approved'
        ).order_by('-download_count')[:6]

        # Total statistics
        total_papers = QuestionPaper.objects.filter(
            status='approved'
        ).count()

        # Format recent papers with S3 preview URLs
        recent_papers_data = []
        for paper in recent_papers:
            preview_url = None
            if paper.s3_key:
                try:
                    preview_url = s3_client.generate_presigned_url(
                        'get_object',
                        Params={
                            'Bucket': settings.AWS_S3_BUCKET_NAME,
                            'Key': paper.s3_key
                        },
                        ExpiresIn=3600  # 1 hour
                    )
                except Exception as e:
                    print(f"Error generating preview URL: {e}")

            recent_papers_data.append({
                'id': str(paper.id),
                'code': paper.course.code if paper.course else 'N/A',
                'title': paper.course.title if paper.course else paper.title or 'Untitled',
                'year': paper.academic_year.year if paper.academic_year else 'N/A',
                'school': paper.school.name if paper.school else 'N/A',
                'downloads': paper.download_count,
                'preview_url': preview_url,
                's3_key': paper.s3_key,
            })

        # Format popular papers
        popular_papers_data = []
        for paper in popular_papers:
            popular_papers_data.append({
                'id': str(paper.id),
                'code': paper.course.code if paper.course else 'N/A',
                'title': paper.course.title if paper.course else paper.title or 'Untitled',
                'downloads': paper.download_count,
            })

        # Get student profile info
        student_profile = None
        try:
            student_profile = user.studentprofile
        except:
            pass

        return Response({
            'total_papers': total_papers,
            'recent_papers': recent_papers_data,
            'popular_papers': popular_papers_data,
            'student': {
                'matricule': user.username,
                'name': f"{user.first_name} {user.last_name}".strip() if user.first_name or user.last_name else user.username,
                'school': student_profile.school.name if student_profile and student_profile.school else 'Not Set',
                'programme': student_profile.programme.name if student_profile and student_profile.programme else 'Not Set',
                'level': student_profile.academic_level.name if student_profile and student_profile.academic_level else 'Not Set',
            }
        })


class CheckPaperExistsView(APIView):
    """
    POST /api/question-bank/check-exists/
    Check if a paper already exists before upload.
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        course_code = request.data.get('course_code', '').strip()
        year = request.data.get('year', '').strip()
        semester = request.data.get('semester', '').strip()
        
        if not course_code:
            return Response({
                'error': 'Course code is required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        from django.db.models import Q
        
        # Search for existing papers
        query = Q(course__code__iexact=course_code, status='approved')
        
        if year:
            query &= Q(academic_year__year__icontains=year)
        if semester:
            query &= Q(semester__name__icontains=semester)
        
        existing_papers = QuestionPaper.objects.filter(query).select_related(
            'course', 'academic_year', 'semester'
        )[:5]
        
        papers_list = []
        for paper in existing_papers:
            papers_list.append({
                'id': str(paper.id),
                'code': paper.course.code if paper.course else 'N/A',
                'title': paper.course.title if paper.course else 'Untitled',
                'year': paper.academic_year.year if paper.academic_year else 'N/A',
                'semester': paper.semester.name if paper.semester else 'N/A',
            })
        
        return Response({
            'exists': len(papers_list) > 0,
            'count': len(papers_list),
            'papers': papers_list,
            'message': f"Found {len(papers_list)} similar paper(s)" if papers_list else "No similar papers found. You can proceed with upload."
        })
