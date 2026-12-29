from django.conf import settings
from django.db import models
from apps.common.models import TimestampedModel


class Permission(TimestampedModel):
    codename = models.CharField(max_length=100, unique=True)
    module = models.CharField(max_length=60)
    description = models.CharField(max_length=200)

    class Meta:
        ordering = ["module", "codename"]

    def __str__(self) -> str:
        return self.codename


class Role(TimestampedModel):
    FRSX_ADMIN = "frsx_admin"
    MUNICIPAL_ADMIN = "municipal_admin"
    EDITOR = "editor"
    MODERATOR = "moderator"
    ADVERTISER = "advertiser"
    CITIZEN = "citizen"

    CODE_CHOICES = [
        (FRSX_ADMIN, "Administrador FRSX"),
        (MUNICIPAL_ADMIN, "Administrador Municipal"),
        (EDITOR, "Editor de Secretaria"),
        (MODERATOR, "Moderador"),
        (ADVERTISER, "Comerciante / Anunciante"),
        (CITIZEN, "Cidadão"),
    ]

    code = models.CharField(max_length=40, choices=CODE_CHOICES, unique=True)
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True, default="")
    permissions = models.ManyToManyField(Permission, blank=True, related_name="roles")

    def __str__(self) -> str:
        return self.name


class Membership(TimestampedModel):
    """
    Binds a user to a specific Municipality with a Role and optional secretariat module scope.
    Core anchor of TOCA's strict multi-tenant isolation.
    """

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="memberships",
    )
    municipality = models.ForeignKey(
        "tenants.Municipality",
        on_delete=models.CASCADE,
        related_name="memberships",
    )
    role = models.ForeignKey(
        Role,
        on_delete=models.PROTECT,
        related_name="memberships",
    )
    department = models.CharField(max_length=120, blank=True, default="")
    allowed_modules = models.JSONField(default=list, blank=True)
    active = models.BooleanField(default=True, db_index=True)

    class Meta:
        unique_together = [("user", "municipality", "role")]
        ordering = ["municipality__name", "user__name"]

    def allows_module(self, module_key: str) -> bool:
        if self.role.code in (Role.FRSX_ADMIN, Role.MUNICIPAL_ADMIN):
            return True
        if not self.allowed_modules:
            return True
        return module_key in self.allowed_modules

    def __str__(self) -> str:
        return f"{self.user.email} @ {self.municipality.slug} ({self.role.code})"
