import uuid
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models
from django.utils import timezone


class UserManager(BaseUserManager):
    def create_user(self, email: str, password: str | None = None, name: str = "", **extra_fields):
        if not email:
            raise ValueError("O campo e-mail é obrigatório.")
        normalized_email = self.normalize_email(email).lower()
        user = self.model(email=normalized_email, name=name.strip(), **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email: str, password: str, name: str = "FRSX Admin", **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_frsx_master", True)
        return self.create_user(email=email, password=password, name=name, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    """
    Citizen & administrative user model.
    LGPD by design (Spec 4.7 & 12): NO CPF field required; phone is optional.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True, db_index=True)
    name = models.CharField(max_length=150)
    phone = models.CharField(max_length=25, blank=True, default="")
    is_frsx_master = models.BooleanField(default=False, db_index=True)
    is_staff = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    lgpd_deleted_at = models.DateTimeField(null=True, blank=True)

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["name"]

    class Meta:
        ordering = ["-created_at"]

    def anonymize_and_deactivate(self) -> None:
        """LGPD right to account deletion without breaking audit referential integrity."""
        self.email = f"deleted-{self.id}@anonymized.toca.local"
        self.name = "Usuário Removido"
        self.phone = ""
        self.is_active = False
        self.set_unusable_password()
        self.lgpd_deleted_at = timezone.now()
        self.save(
            update_fields=[
                "email",
                "name",
                "phone",
                "is_active",
                "password",
                "lgpd_deleted_at",
                "updated_at",
            ]
        )

    def __str__(self) -> str:
        return f"{self.name} <{self.email}>"
