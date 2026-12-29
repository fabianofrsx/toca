from django.conf import settings
from django.db import models
from apps.common.models import TenantScopedModel, TimestampedModel


class Notification(TenantScopedModel):
    CATEGORY_CHOICES = [
        ("official", "Comunicados importantes"),
        ("event", "Novos eventos"),
        ("opportunity", "Oportunidades"),
        ("update", "Atualizações de interesse"),
    ]
    STATUS_CHOICES = [
        ("draft", "Rascunho"),
        ("queued", "Na fila"),
        ("sent", "Enviada"),
    ]

    title = models.CharField(max_length=160)
    body = models.TextField()
    category = models.CharField(max_length=30, choices=CATEGORY_CHOICES, default="official")
    destination_path = models.CharField(max_length=240, blank=True, default="/tabs/inicio")
    sent_at = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="sent")

    class Meta:
        ordering = ["-sent_at", "-created_at"]

    def __str__(self) -> str:
        return self.title


class DeviceToken(TimestampedModel):
    """Stores FCM push registration tokens per municipality and optional citizen user."""

    municipality = models.ForeignKey(
        "tenants.Municipality",
        on_delete=models.CASCADE,
        related_name="device_tokens",
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="device_tokens",
    )
    token = models.CharField(max_length=255, unique=True)
    platform = models.CharField(max_length=20, default="android")
    preferences = models.JSONField(default=dict, blank=True)
    active = models.BooleanField(default=True)
