from django.db import models
from apps.common.models import TimestampedModel
from apps.common.validators import validate_image_upload

DEFAULT_ENABLED_MODULES = [
    "explore",
    "events",
    "offers",
    "opportunities",
    "official_posts",
    "tourism",
    "notifications",
    "advertising",
]

DEFAULT_HOME_SECTIONS = [
    "banners",
    "events",
    "offers",
    "opportunities",
    "official_posts",
    "tourism",
]


class CommercialPlan(TimestampedModel):
    STATUS_CHOICES = [
        ("active", "Ativo"),
        ("inactive", "Inativo"),
    ]
    PERIOD_CHOICES = [
        ("monthly", "Mensal"),
        ("quarterly", "Trimestral"),
        ("annual", "Anual"),
    ]

    name = models.CharField(max_length=120, unique=True)
    price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    admin_user_limit = models.PositiveIntegerField(default=10)
    available_modules = models.JSONField(default=list)
    features = models.JSONField(default=list)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="active")
    billing_period = models.CharField(max_length=20, choices=PERIOD_CHOICES, default="monthly")

    class Meta:
        ordering = ["price", "name"]

    def __str__(self) -> str:
        return self.name


class Municipality(TimestampedModel):
    name = models.CharField(max_length=140)
    slug = models.SlugField(max_length=100, unique=True, db_index=True)
    state = models.CharField(max_length=2, default="AL")
    logo = models.ImageField(
        upload_to="tenants/logos/",
        null=True,
        blank=True,
        validators=[validate_image_upload],
    )
    logo_text = models.CharField(max_length=4, default="TC")
    primary_color = models.CharField(max_length=7, default="#2563EB")
    secondary_color = models.CharField(max_length=7, default="#16A36A")
    active = models.BooleanField(default=True, db_index=True)
    plan = models.ForeignKey(
        CommercialPlan,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="municipalities",
    )
    is_demo = models.BooleanField(default=False)

    class Meta:
        verbose_name_plural = "Municipalities"
        ordering = ["name"]

    def __str__(self) -> str:
        return f"{self.name} — {self.state}"


class AppConfiguration(TimestampedModel):
    municipality = models.OneToOneField(
        Municipality,
        on_delete=models.CASCADE,
        related_name="app_config",
    )
    app_name = models.CharField(max_length=140)
    tagline = models.CharField(max_length=180, default="Sua cidade em um só lugar")
    app_icon = models.ImageField(
        upload_to="tenants/icons/",
        null=True,
        blank=True,
        validators=[validate_image_upload],
    )
    splash_image = models.ImageField(
        upload_to="tenants/splash/",
        null=True,
        blank=True,
        validators=[validate_image_upload],
    )
    splash_bg_color = models.CharField(max_length=7, default="#2563EB")
    enabled_modules = models.JSONField(default=list)
    home_sections = models.JSONField(default=list)
    theme_configuration = models.JSONField(default=dict, blank=True)
    allow_ads = models.BooleanField(default=True)

    def save(self, *args, **kwargs):
        if not self.enabled_modules:
            self.enabled_modules = list(DEFAULT_ENABLED_MODULES)
        if not self.home_sections:
            self.home_sections = list(DEFAULT_HOME_SECTIONS)
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"Config ({self.app_name})"
