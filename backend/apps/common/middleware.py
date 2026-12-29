from django.utils.deprecation import MiddlewareMixin


class TenantResolutionMiddleware(MiddlewareMixin):
    """
    Resolves `request.tenant` for public citizen requests using the configured
    `X-Tenant-Slug` header (injected by the white-label mobile app).

    SECURITY RULE (Spec 10.4):
    Authenticated municipal admin, editor, moderator, and merchant endpoints MUST NEVER
    trust this header alone — they strictly validate and bind the tenant from the user's
    verified active `Membership` in `apps.permissions`.
    """

    def process_request(self, request):
        from apps.tenants.models import Municipality

        request.tenant = None
        slug = (request.headers.get("X-Tenant-Slug") or "").strip().lower()
        if slug:
            request.tenant = Municipality.objects.filter(slug=slug, active=True).first()
