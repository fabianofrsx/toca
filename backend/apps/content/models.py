from django.conf import settings
from django.db import models
from apps.common.models import TenantScopedModel
from apps.common.validators import validate_image_upload


class Category(TenantScopedModel):
    DOMAIN_CHOICES = [
        ("business", "Estabelecimentos"),
        ("event", "Eventos"),
        ("opportunity", "Oportunidades"),
        ("post", "Comunicados"),
        ("tourism", "Turismo"),
    ]

    domain = models.CharField(max_length=30, choices=DOMAIN_CHOICES, db_index=True)
    name = models.CharField(max_length=80)
    slug = models.SlugField(max_length=90)
    active = models.BooleanField(default=True)

    class Meta:
        unique_together = [("municipality", "domain", "slug")]
        ordering = ["domain", "name"]

    def __str__(self) -> str:
        return f"{self.name} ({self.domain})"


class Post(TenantScopedModel):
    """Official municipal communiqué (strictly no commercial ads)."""

    STATUS_CHOICES = [
        ("draft", "Rascunho"),
        ("scheduled", "Agendado"),
        ("published", "Publicado"),
        ("archived", "Arquivado"),
    ]

    title = models.CharField(max_length=220)
    summary = models.TextField(blank=True, default="")
    content = models.TextField()
    category = models.CharField(max_length=60, default="Comunicados")
    department = models.CharField(max_length=120, default="Secretaria de Comunicação")
    cover_image = models.ImageField(
        upload_to="posts/covers/",
        null=True,
        blank=True,
        validators=[validate_image_upload],
    )
    cover_image_url = models.CharField(max_length=300, blank=True, default="")
    attachments = models.JSONField(default=list, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="draft", db_index=True)
    scheduled_for = models.DateTimeField(null=True, blank=True)
    published_at = models.DateTimeField(null=True, blank=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="authored_posts",
    )

    class Meta:
        ordering = ["-published_at", "-created_at"]

    def __str__(self) -> str:
        return self.title


class Banner(TenantScopedModel):
    DEST_CHOICES = [
        ("event", "Evento"),
        ("campaign", "Campanha"),
        ("business", "Estabelecimento"),
        ("offer", "Oferta"),
        ("post", "Comunicado"),
        ("internal", "Página interna"),
    ]

    title = models.CharField(max_length=160)
    subtitle = models.CharField(max_length=220, blank=True, default="")
    cta_label = models.CharField(max_length=60, default="Ver mais")
    image = models.ImageField(
        upload_to="banners/",
        null=True,
        blank=True,
        validators=[validate_image_upload],
    )
    image_url = models.CharField(max_length=300, blank=True, default="")
    destination_type = models.CharField(max_length=30, choices=DEST_CHOICES, default="internal")
    destination_path = models.CharField(max_length=240, default="/tabs/inicio")
    is_sponsored = models.BooleanField(default=False)
    order = models.PositiveIntegerField(default=0)
    active = models.BooleanField(default=True, db_index=True)
    start_date = models.DateTimeField(null=True, blank=True)
    end_date = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["order", "-created_at"]

    def __str__(self) -> str:
        return self.title
