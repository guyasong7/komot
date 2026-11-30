from django.contrib import admin
from .models import DocumentVerificationResult, DuplicateMatch


@admin.register(DocumentVerificationResult)
class DocumentVerificationResultAdmin(admin.ModelAdmin):
    list_display = ["paper_id", "status", "cuib_confidence", "created_at"]
    list_filter = ["status"]
    readonly_fields = ["id", "paper_id", "created_at", "updated_at"]


@admin.register(DuplicateMatch)
class DuplicateMatchAdmin(admin.ModelAdmin):
    list_display = ["paper_id", "matched_paper_id", "match_type", "similarity_score"]
    list_filter = ["match_type"]
