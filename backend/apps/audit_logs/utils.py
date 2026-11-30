"""
Utility function for recording audit log entries.
Import this in any app that needs to log actions.
"""
import logging
from .models import AuditLog

logger = logging.getLogger("komot")


def log_action(user, action: str, description: str = "", request=None, extra: dict = None):
    """
    Record an audit log entry.

    Args:
        user: The User instance performing the action (or None for system actions).
        action: Short uppercase string identifying the action, e.g. "REGISTER", "APPROVE_DOCUMENT".
        description: Human-readable detail.
        request: Optional DRF/Django request — used to extract IP and user-agent.
        extra: Optional dict of additional structured data.
    """
    ip = None
    ua = ""
    if request:
        ip = _get_client_ip(request)
        ua = request.META.get("HTTP_USER_AGENT", "")[:500]

    try:
        AuditLog.objects.create(
            user=user,
            action=action,
            description=description,
            ip_address=ip,
            user_agent=ua,
            extra=extra or {},
        )
    except Exception as exc:
        # Never let audit logging break application flow
        logger.error("Failed to write audit log: %s", exc)


def _get_client_ip(request) -> str | None:
    forwarded = request.META.get("HTTP_X_FORWARDED_FOR")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.META.get("REMOTE_ADDR")
