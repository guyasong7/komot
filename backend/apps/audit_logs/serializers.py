from rest_framework import serializers
from .models import AuditLog


class AuditLogSerializer(serializers.ModelSerializer):
    user_matricule = serializers.CharField(source="user.matricule", read_only=True, default=None)

    class Meta:
        model = AuditLog
        fields = ["id", "user_matricule", "action", "description", "ip_address", "extra", "created_at"]
