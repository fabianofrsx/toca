from django.conf import settings
from django.db import models
from apps.common.models import TimestampedModel


class Favorite(TimestampedModel):
    ENTITY_CHOICES = [
        ("business", "Estabelecimento"),
        ("event", "Evento"),
        ("offer", "Oferta"),
        ("opportunity", "Oportunidade"),
        ("tourism", "Turismo"),
    ]

    municipality = models.ForeignKey(
        "tenants.Municipality",
        on_delete=models.CASCADE,
        related_name="favorites",
        db_index=True,
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="favorites",
    )
    entity_type = models.CharField(max_length=30, choices=ENTITY_CHOICES)
    entity_id = models.CharField(max_length=80)

    class Meta:
        unique_together = [("municipality", "user", "entity_type", "entity_id")]
        ordering = ["-created_at"]


class AnalyticsEvent(TimestampedModel):
    EVENT_CHOICES = [
        ("page_view", "Visualização de tela"),
        ("view_business", "Visualização de estabelecimento"),
        ("view_offer", "Visualização de oferta"),
        ("view_event", "Visualização de evento"),
        ("view_post", "Visualização de comunicado"),
        ("view_opportunity", "Visualização de oportunidade"),
        ("click_whatsapp", "Clique em WhatsApp"),
        ("click_maps", "Clique em localização"),
        ("click_external", "Clique em link externo"),
        ("ad_impression", "Impressão de anúncio"),
        ("ad_click", "Clique em anúncio"),
    ]

    municipality = models.ForeignKey(
        "tenants.Municipality",
        on_delete=models.CASCADE,
        related_name="analytics_events",
        db_index=True,
    )
    event_type = models.CharField(max_length=40, choices=EVENT_CHOICES, db_index=True)
    entity_type = models.CharField(max_length=40, blank=True, default="")
    entity_id = models.CharField(max_length=80, blank=True, default="")
    metadata = models.JSONField(default=dict, blank=True)

    class Meta:
        ordering = ["-created_at"]
