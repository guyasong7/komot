from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.accounts.permissions import IsAdminUser
from .models import StudentGuide, GuideCategory, GuideHelpful
from .serializers import (
    GuideCategorySerializer, StudentGuideListSerializer,
    StudentGuideDetailSerializer, StudentGuideWriteSerializer,
)


class GuideCategoryListView(generics.ListAPIView):
    queryset = GuideCategory.objects.filter(is_active=True).prefetch_related("guides")
    serializer_class = GuideCategorySerializer
    permission_classes = [permissions.IsAuthenticated]


class StudentGuideListView(generics.ListAPIView):
    serializer_class = StudentGuideListSerializer
    permission_classes = [permissions.IsAuthenticated]
    search_fields = ["title", "short_description"]
    filterset_fields = ["category__slug"]

    def get_queryset(self):
        return StudentGuide.objects.filter(status="published").select_related("category")


class StudentGuideDetailView(generics.RetrieveAPIView):
    queryset = StudentGuide.objects.filter(status="published").prefetch_related("steps", "attachments")
    serializer_class = StudentGuideDetailSerializer
    permission_classes = [permissions.IsAuthenticated]
    lookup_field = "slug"


class AdminGuideListCreateView(generics.ListCreateAPIView):
    queryset = StudentGuide.objects.all().select_related("category", "created_by")
    permission_classes = [IsAdminUser]

    def get_serializer_class(self):
        if self.request.method == "POST":
            return StudentGuideWriteSerializer
        return StudentGuideListSerializer

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class AdminGuideDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = StudentGuide.objects.all()
    permission_classes = [IsAdminUser]

    def get_serializer_class(self):
        if self.request.method in ("PUT", "PATCH"):
            return StudentGuideWriteSerializer
        return StudentGuideDetailSerializer


class MarkHelpfulView(APIView):
    """POST /api/guides/<pk>/helpful/ — toggle helpful mark."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        try:
            guide = StudentGuide.objects.get(pk=pk, status="published")
        except StudentGuide.DoesNotExist:
            return Response({"detail": "Not found."}, status=404)

        vote, created = GuideHelpful.objects.get_or_create(user=request.user, guide=guide)
        if created:
            StudentGuide.objects.filter(pk=pk).update(helpful_count=guide.helpful_count + 1)
            return Response({"helpful": True}, status=201)
        vote.delete()
        StudentGuide.objects.filter(pk=pk).update(helpful_count=max(0, guide.helpful_count - 1))
        return Response({"helpful": False})
