from rest_framework import serializers
from .models import DocumentVerificationResult, DuplicateMatch


class DuplicateMatchSerializer(serializers.ModelSerializer):
    class Meta:
        model = DuplicateMatch
        fields = ["id", "matched_paper_id", "match_type", "similarity_score", "created_at"]


class DocumentVerificationResultSerializer(serializers.ModelSerializer):
    duplicate_matches = serializers.SerializerMethodField()

    class Meta:
        model = DocumentVerificationResult
        fields = [
            "id", "paper_id", "status",
            "extracted_university", "extracted_department",
            "extracted_course_title", "extracted_course_code",
            "extracted_year", "extracted_semester",
            "cuib_confidence", "cuib_signals",
            "flags", "processing_errors",
            "duplicate_matches", "created_at", "updated_at",
        ]

    def get_duplicate_matches(self, obj):
        matches = DuplicateMatch.objects.filter(paper_id=obj.paper_id)
        return DuplicateMatchSerializer(matches, many=True).data
