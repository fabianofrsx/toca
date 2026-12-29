from rest_framework import permissions
from rest_framework.exceptions import PermissionDenied
from apps.permissions.models import Membership, Role


class IsFRSXMaster(permissions.BasePermission):
    message = "Acesso restrito a administradores FRSX Master."

    def has_permission(self, request, view) -> bool:
        return bool(
            request.user
            and request.user.is_authenticated
            and getattr(request.user, "is_frsx_master", False)
        )


def resolve_user_membership(request, allowed_roles: tuple[str, ...], module_key: str | None = None):
    """
    Strictly resolves the authenticated user's tenant membership.

    Anti-tampering rules (Spec 10.4):
    - Never trusts a client-supplied `municipality` body field or unauthorized `X-Tenant-Slug`.
    - If `X-Tenant-Slug` is present and points to a municipality where the user has NO active
      membership with an allowed role, immediately raises `PermissionDenied` (HTTP 403).
    - If the user has an active membership for a single municipality, binds strictly to it.
    """
    user = request.user
    if not user or not user.is_authenticated:
        raise PermissionDenied("Autenticação obrigatória.")

    header_slug = (request.headers.get("X-Tenant-Slug") or "").strip().lower()
    qs = Membership.objects.select_related("municipality", "role").filter(
        user=user,
        active=True,
        municipality__active=True,
        role__code__in=allowed_roles,
    )

    if header_slug:
        membership = qs.filter(municipality__slug=header_slug).first()
        if not membership:
            raise PermissionDenied("Acesso negado: usuário não pertence ao município informado.")
    else:
        membership = qs.first()
        if not membership:
            raise PermissionDenied("Acesso negado: perfil sem permissão municipal ativa.")

    # Also block attempts to spoof another municipality ID via query params or payload
    spoofed_id = request.query_params.get("municipality") or (
        request.data.get("municipality") if isinstance(request.data, dict) else None
    )
    if spoofed_id and str(spoofed_id) != str(membership.municipality_id):
        raise PermissionDenied("Operação bloqueada: isolamento multi-tenant violado.")

    if module_key and not membership.allows_module(module_key):
        raise PermissionDenied(f"Perfil sem autorização para o módulo '{module_key}'.")

    return membership


class IsMunicipalStaff(permissions.BasePermission):
    allowed_roles = (Role.MUNICIPAL_ADMIN, Role.EDITOR, Role.MODERATOR)

    def has_permission(self, request, view) -> bool:
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_frsx_master:
            return True
        module_key = getattr(view, "module_key", None)
        membership = resolve_user_membership(request, self.allowed_roles, module_key=module_key)
        request.active_membership = membership
        request.active_tenant = membership.municipality
        return True


class IsMerchantUser(permissions.BasePermission):
    allowed_roles = (Role.ADVERTISER, Role.MUNICIPAL_ADMIN)

    def has_permission(self, request, view) -> bool:
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_frsx_master:
            return True
        membership = resolve_user_membership(request, self.allowed_roles)
        request.active_membership = membership
        request.active_tenant = membership.municipality
        return True
