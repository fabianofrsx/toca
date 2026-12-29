from django.db import models
from apps.common.models import TenantScopedModel
from apps.common.validators import validate_image_upload


class TourismPlace(TenantScopedModel):
    STATUS_CHOICES = [
        ("draft", "Rascunho"),
        ("published", "Publicado"),
        ("archived", "Arquivado"),
    ]

    name = models.CharField(max_length=180)
    category = models.CharField(max_length=60, default="Pontos históricos", db_index=True)
    short_description = models.CharField(max_length=200, blank=True, default="")
    description = models.TextField()
    cover_image = models.ImageField(
        upload_to="tourism/covers/",
        null=True,
        blank=True,
        validators=[validate_image_upload],
    )
    cover_image_url = models.CharField(max_length=300, blank=True, default="")
    gallery = models.JSONField(default=list, blank=True)
    address = models.CharField(max_length=240)
    opening_hours = models.CharField(max_length=120, blank=True, default="")
    access_info = models.TextField(blank=True, default="")
    contact = models.CharField(max_length=100, blank=True, default="")
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="draft", db_index=True)

    class Meta:
        ordering = ["name"]

    def __str__(self) -> str:
        return self.name
