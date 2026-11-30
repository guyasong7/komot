from rest_framework import serializers
from .models import ReceiptScan, ExtractedField


class ExtractedFieldSerializer(serializers.ModelSerializer):
    class Meta:
        model = ExtractedField
        fields = ["id", "field_name", "field_value", "confidence", "is_uncertain"]


class ReceiptScanSerializer(serializers.ModelSerializer):
    fields = ExtractedFieldSerializer(many=True, read_only=True)

    class Meta:
        model = ReceiptScan
        fields = [
            "id", "file_name", "file_size", "mime_type",
            "status", "raw_text", "ocr_confidence", "error_message",
            "fields", "created_at", "processed_at",
        ]
        read_only_fields = ["status", "raw_text", "ocr_confidence", "error_message", "created_at", "processed_at"]
