from django.db import models
from apps.common.models import TenantScopedModel


class PublicService(TenantScopedModel):
    STATUS_CHOICES = [
        ("draft", "Rascunho"),
        ("published", "Publicado"),
        ("archived", "Arquivado"),
    ]

    name = models.CharField(max_length=180)
    description = models.TextField()
    department = models.CharField(max_length=120)
    address = models.CharField(max_length=240, blank=True, default="")
    phone = models.CharField(max_length=40, blank=True, default="")
    opening_hours = models.CharField(max_length=120, blank=True, default="")
    service_url = models.URLField(blank=True, default="")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="published", db_index=True)

    class Meta:
        ordering = ["name"]

    def __str__(self) -> str:
        return self.name
