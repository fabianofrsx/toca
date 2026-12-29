from django.db import models
from apps.common.models import TenantScopedModel


class Opportunity(TenantScopedModel):
    STATUS_CHOICES = [
        ("draft", "Rascunho"),
        ("published", "Publicada"),
        ("archived", "Arquivada"),
    ]

    title = models.CharField(max_length=200)
    description = models.TextField()
    organization = models.CharField(max_length=160)
    category = models.CharField(max_length=60, default="Empregos", db_index=True)
    requirements = models.JSONField(default=list, blank=True)
    benefits = models.JSONField(default=list, blank=True)
    deadline = models.DateField(null=True, blank=True, db_index=True)
    location = models.CharField(max_length=180, blank=True, default="")
    application_url = models.URLField()
    contact = models.CharField(max_length=140, blank=True, default="")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="draft", db_index=True)

    class Meta:
        verbose_name_plural = "Opportunities"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.title
