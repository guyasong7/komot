from rest_framework import generics, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from apps.accounts.permissions import IsAdminUser
from .models import DocumentVerificationResult
from .serializers import DocumentVerificationResultSerializer


class VerificationResultDetailView(generics.RetrieveAPIView):
    """GET /api/verification/<paper_id>/ — admin views verification result for a paper."""
    serializer_class = DocumentVerificationResultSerializer
    permission_classes = [IsAdminUser]

    def get_object(self):
        paper_id = self.kwargs["paper_id"]
        return DocumentVerificationResult.objects.get(paper_id=paper_id)


class VerificationResultListView(generics.ListAPIView):
    """GET /api/verification/ — list all verification results (admin)."""
    serializer_class = DocumentVerificationResultSerializer
    permission_classes = [IsAdminUser]
    filterset_fields = ["status"]
    ordering_fields = ["created_at"]

    def get_queryset(self):
        return DocumentVerificationResult.objects.all()
