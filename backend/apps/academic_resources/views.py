import boto3
from django.conf import settings
from django.db.models import F
from django_filters import rest_framework as filters
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsAdminUser
from .models import ReferenceMaterial, ReferenceProject, ResourceBookmark, ResourceDownload, ResourceCategory
from .serializers import ReferenceMaterialSerializer, ReferenceProjectSerializer, ResourceCategorySerializer


class ResourceFilter(filters.FilterSet):
    school = filters.UUIDFilter(field_name="school_id")
    department = filters.UUIDFilter(field_name="department_id")
    programme = filters.UUIDFilter(field_name="programme_id")
    qualification = filters.UUIDFilter(field_name="qualification_id")
    level = filters.UUIDFilter(field_name="academic_level_id")
    course = filters.UUIDFilter(field_name="course_id")
    year = filters.UUIDFilter(field_name="academic_year_id")


class ReferenceMaterialListCreateView(generics.ListCreateAPIView):
    serializer_class = ReferenceMaterialSerializer
    filterset_class = ResourceFilter
    search_fields = ["title", "author", "publisher", "course__title", "course__code"]
    ordering_fields = ["created_at", "title", "download_count"]

    def get_queryset(self):
        return ReferenceMaterial.objects.filter(status="published").select_related(
            "school", "department", "course", "academic_year", "category"
        )

    def get_permissions(self):
        return [IsAdminUser()] if self.request.method == "POST" else [permissions.IsAuthenticated()]


class ReferenceMaterialDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = ReferenceMaterial.objects.all()
    serializer_class = ReferenceMaterialSerializer

    def get_permissions(self):
        return [IsAdminUser()] if self.request.method != "GET" else [permissions.IsAuthenticated()]


class ReferenceProjectListCreateView(generics.ListCreateAPIView):
    serializer_class = ReferenceProjectSerializer
    filterset_class = ResourceFilter
    search_fields = ["title", "student_name", "supervisor", "course__title"]
    ordering_fields = ["created_at", "title", "download_count"]

    def get_queryset(self):
        return ReferenceProject.objects.filter(status="published").select_related(
            "school", "department", "course", "academic_year"
        )

    def get_permissions(self):
        return [IsAdminUser()] if self.request.method == "POST" else [permissions.IsAuthenticated()]


class ReferenceProjectDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = ReferenceProject.objects.all()
    serializer_class = ReferenceProjectSerializer

    def get_permissions(self):
        return [IsAdminUser()] if self.request.method != "GET" else [permissions.IsAuthenticated()]


def _generate_presigned_url(s3_key: str) -> str:
    s3 = boto3.client(
        "s3",
        aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
        aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
        region_name=settings.AWS_S3_REGION,
    )
    return s3.generate_presigned_url(
        "get_object",
        Params={"Bucket": settings.AWS_S3_BUCKET_NAME, "Key": s3_key},
        ExpiresIn=settings.AWS_S3_PRESIGNED_URL_EXPIRY,
    )


class DownloadMaterialView(APIView):
    """GET /api/library/materials/<pk>/download/ — returns a presigned S3 URL."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, pk):
        try:
            obj = ReferenceMaterial.objects.get(pk=pk, status="published")
        except ReferenceMaterial.DoesNotExist:
            return Response({"detail": "Not found."}, status=status.HTTP_404_NOT_FOUND)

        url = _generate_presigned_url(obj.s3_key)
        ReferenceMaterial.objects.filter(pk=pk).update(download_count=F("download_count") + 1)
        ResourceDownload.objects.create(
            user=request.user,
            resource_type=ResourceDownload.ResourceType.MATERIAL,
            resource_id=obj.id,
        )
        return Response({"url": url, "file_name": obj.file_name})


class DownloadProjectView(APIView):
    """GET /api/library/projects/<pk>/download/ — returns a presigned S3 URL."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, pk):
        try:
            obj = ReferenceProject.objects.get(pk=pk, status="published")
        except ReferenceProject.DoesNotExist:
            return Response({"detail": "Not found."}, status=status.HTTP_404_NOT_FOUND)

        url = _generate_presigned_url(obj.s3_key)
        ReferenceProject.objects.filter(pk=pk).update(download_count=F("download_count") + 1)
        ResourceDownload.objects.create(
            user=request.user,
            resource_type=ResourceDownload.ResourceType.PROJECT,
            resource_id=obj.id,
        )
        return Response({"url": url, "file_name": obj.file_name})


class BookmarkToggleView(APIView):
    """POST /api/library/bookmarks/ — toggle a bookmark on/off."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        resource_type = request.data.get("resource_type")
        resource_id = request.data.get("resource_id")
        if not resource_type or not resource_id:
            return Response({"detail": "resource_type and resource_id required."}, status=400)

        bookmark, created = ResourceBookmark.objects.get_or_create(
            user=request.user,
            resource_type=resource_type,
            resource_id=resource_id,
        )
        if not created:
            bookmark.delete()
            return Response({"bookmarked": False})
        return Response({"bookmarked": True}, status=status.HTTP_201_CREATED)


class ResourceCategoryListView(generics.ListAPIView):
    queryset = ResourceCategory.objects.filter(is_active=True)
    serializer_class = ResourceCategorySerializer
    permission_classes = [permissions.AllowAny]
