from django.contrib import admin
from .models import AuditLog


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ["action", "user", "description", "ip_address", "created_at"]
    list_filter = ["action"]
    search_fields = ["action", "user__matricule", "description"]
    readonly_fields = ["id", "user", "action", "description", "ip_address", "user_agent", "extra", "created_at"]

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False
