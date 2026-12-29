from django.conf import settings
from django.db import models
from apps.common.models import TimestampedModel


class AuditLog(TimestampedModel):
    municipality = models.ForeignKey(
        "tenants.Municipality",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="audit_logs",
        db_index=True,
    )
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="audit_logs",
    )
    action = models.CharField(max_length=80, db_index=True)
    target_model = models.CharField(max_length=80)
    target_id = models.CharField(max_length=80, blank=True, default="")
    metadata = models.JSONField(default=dict, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.action} on {self.target_model} ({self.target_id})"


def record_audit(
    *,
    action: str,
    target_model: str,
    target_id: str = "",
    municipality=None,
    actor=None,
    metadata: dict | None = None,
    request=None,
) -> AuditLog:
    ip = None
    if request is not None:
        forwarded = request.META.get("HTTP_X_FORWARDED_FOR")
        ip = forwarded.split(",")[0].strip() if forwarded else request.META.get("REMOTE_ADDR")
    return AuditLog.objects.create(
        municipality=municipality,
        actor=actor if (actor and getattr(actor, "is_authenticated", False)) else None,
        action=action,
        target_model=target_model,
        target_id=str(target_id),
        metadata=metadata or {},
        ip_address=ip,
    )
