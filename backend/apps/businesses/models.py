from django.conf import settings
from django.db import models
from apps.common.models import TenantScopedModel
from apps.common.validators import validate_image_upload


class Business(TenantScopedModel):
    STATUS_CHOICES = [
        ("pending", "Aguardando aprovação"),
        ("published", "Publicado"),
        ("rejected", "Rejeitado"),
        ("archived", "Arquivado"),
    ]

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="owned_businesses",
    )
    name = models.CharField(max_length=180)
    description = models.TextField(blank=True, default="")
    category = models.CharField(max_length=60, default="Outros", db_index=True)
    logo = models.ImageField(
        upload_to="businesses/logos/",
        null=True,
        blank=True,
        validators=[validate_image_upload],
    )
    cover_image = models.ImageField(
        upload_to="businesses/covers/",
        null=True,
        blank=True,
        validators=[validate_image_upload],
    )
    cover_image_url = models.CharField(max_length=300, blank=True, default="")
    address = models.CharField(max_length=240)
    neighborhood = models.CharField(max_length=120, blank=True, default="")
    phone = models.CharField(max_length=30, blank=True, default="")
    whatsapp = models.CharField(max_length=30, blank=True, default="")
    instagram = models.CharField(max_length=100, blank=True, default="")
    website = models.URLField(blank=True, default="")
    opening_hours = models.CharField(max_length=120, blank=True, default="")
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)
    is_sponsored = models.BooleanField(default=False)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending", db_index=True)

    class Meta:
        verbose_name_plural = "Businesses"
        ordering = ["-is_sponsored", "name"]

    def __str__(self) -> str:
        return self.name


class BusinessImage(TenantScopedModel):
    business = models.ForeignKey(Business, on_delete=models.CASCADE, related_name="images")
    image = models.ImageField(upload_to="businesses/gallery/", validators=[validate_image_upload])
    caption = models.CharField(max_length=140, blank=True, default="")
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "created_at"]


class Offer(TenantScopedModel):
    STATUS_CHOICES = [
        ("pending", "Aguardando aprovação"),
        ("published", "Publicada"),
        ("rejected", "Rejeitada"),
        ("archived", "Arquivada"),
    ]

    business = models.ForeignKey(Business, on_delete=models.CASCADE, related_name="offers")
    title = models.CharField(max_length=180)
    description = models.TextField()
    highlight_badge = models.CharField(max_length=40, blank=True, default="")
    image = models.ImageField(
        upload_to="offers/",
        null=True,
        blank=True,
        validators=[validate_image_upload],
    )
    image_url = models.CharField(max_length=300, blank=True, default="")
    valid_until = models.DateField(db_index=True)
    is_sponsored = models.BooleanField(default=False)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending", db_index=True)

    class Meta:
        ordering = ["-is_sponsored", "valid_until", "-created_at"]

    def __str__(self) -> str:
        return f"{self.title} ({self.business.name})"
