from django.conf import settings
from django.db import models
from apps.common.models import TenantScopedModel
from apps.common.validators import validate_image_upload


class Advertisement(TenantScopedModel):
    """
    Controlled municipal advertising (Spec 4.9).
    Strictly separated from official content; never uses sensitive data targeting.
    """

    PLACEMENT_CHOICES = [
        ("banner", "Banner publicitário"),
        ("sponsored_business", "Estabelecimento patrocinado"),
        ("sponsored_offer", "Oferta patrocinada"),
        ("admob", "Anúncio AdMob"),
    ]
    STATUS_CHOICES = [
        ("pending", "Aguardando aprovação"),
        ("active", "Ativa"),
        ("paused", "Pausada"),
        ("ended", "Encerrada"),
    ]

    advertiser = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="advertisements",
    )
    title = models.CharField(max_length=160)
    image = models.ImageField(
        upload_to="ads/",
        null=True,
        blank=True,
        validators=[validate_image_upload],
    )
    image_url = models.CharField(max_length=300, blank=True, default="")
    destination_url = models.CharField(max_length=300)
    placement = models.CharField(max_length=30, choices=PLACEMENT_CHOICES, default="banner")
    start_date = models.DateTimeField()
    end_date = models.DateTimeField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending", db_index=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.title} [{self.placement}]"
