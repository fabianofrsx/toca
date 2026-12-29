from django.db import models
from apps.common.models import TenantScopedModel
from apps.common.validators import validate_image_upload


class Event(TenantScopedModel):
    STATUS_CHOICES = [
        ("draft", "Rascunho"),
        ("published", "Publicado"),
        ("archived", "Arquivado"),
    ]

    title = models.CharField(max_length=200)
    description = models.TextField()
    cover_image = models.ImageField(
        upload_to="events/covers/",
        null=True,
        blank=True,
        validators=[validate_image_upload],
    )
    cover_image_url = models.CharField(max_length=300, blank=True, default="")
    gallery = models.JSONField(default=list, blank=True)
    category = models.CharField(max_length=60, default="Cultura", db_index=True)
    start_date = models.DateTimeField(db_index=True)
    end_date = models.DateTimeField(null=True, blank=True)
    location = models.CharField(max_length=180)
    address = models.CharField(max_length=240, blank=True, default="")
    organizer = models.CharField(max_length=140, blank=True, default="")
    registration_url = models.URLField(blank=True, default="")
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)
    is_free = models.BooleanField(default=True)
    is_sponsored = models.BooleanField(default=False)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="draft", db_index=True)

    class Meta:
        ordering = ["start_date", "-created_at"]

    def __str__(self) -> str:
        return self.title
