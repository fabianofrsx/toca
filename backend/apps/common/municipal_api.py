from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.accounts.models import User
from apps.advertising.models import Advertisement
from apps.analytics.models import AnalyticsEvent
from apps.audit.models import AuditLog, record_audit
from apps.businesses.models import Business, Offer
from apps.common.serializers import (
    AdvertisementSerializer,
    AuditLogSerializer,
    BannerSerializer,
    BusinessSerializer,
    EventSerializer,
    MembershipManageSerializer,
    NotificationSerializer,
    OfferSerializer,
    OpportunitySerializer,
    PostSerializer,
    PublicServiceSerializer,
    TourismPlaceSerializer,
)
from apps.public_services.models import PublicService
from apps.content.models import Banner, Post
from apps.events.models import Event
from apps.notifications.models import Notification
from apps.notifications.tasks import dispatch_push_notification_task
from apps.opportunities.models import Opportunity
from apps.permissions.guards import IsMunicipalStaff
from apps.permissions.models import Membership, Role
from apps.tenants.models import Municipality
from apps.tourism.models import TourismPlace


def resolve_municipal_tenant(request) -> Municipality:
    """
    Returns the strictly verified tenant for municipal staff.
    For FRSX Master users inspecting a specific municipality, requires `X-Tenant-Slug`.
    """
    if hasattr(request, "active_tenant") and request.active_tenant:
        return request.active_tenant
    if request.user.is_frsx_master:
        slug = (request.headers.get("X-Tenant-Slug") or "").strip().lower()
        tenant = Municipality.objects.filter(slug=slug, active=True).first() if slug else None
        if tenant:
            return tenant
    raise PermissionDenied("Município não resolvido para este operador.")


class BaseMunicipalViewSet(viewsets.ModelViewSet):
    permission_classes = [IsMunicipalStaff]
    model_class = None
    audit_prefix = "municipal.resource"

    def get_queryset(self):
        tenant = resolve_municipal_tenant(self.request)
        return self.model_class.objects.for_tenant(tenant)

    def perform_create(self, serializer):
        tenant = resolve_municipal_tenant(self.request)
        instance = serializer.save(municipality=tenant)
        record_audit(
            action=f"{self.audit_prefix}.create",
            target_model=self.model_class.__name__,
            target_id=str(instance.id),
            municipality=tenant,
            actor=self.request.user,
            request=self.request,
        )

    def perform_update(self, serializer):
        tenant = resolve_municipal_tenant(self.request)
        instance = serializer.save(municipality=tenant)
        record_audit(
            action=f"{self.audit_prefix}.update",
            target_model=self.model_class.__name__,
            target_id=str(instance.id),
            municipality=tenant,
            actor=self.request.user,
            request=self.request,
        )

    def perform_destroy(self, instance):
        tenant = resolve_municipal_tenant(self.request)
        instance.soft_delete()
        record_audit(
            action=f"{self.audit_prefix}.archive_delete",
            target_model=self.model_class.__name__,
            target_id=str(instance.id),
            municipality=tenant,
            actor=self.request.user,
            request=self.request,
        )


class MunicipalDashboardView(APIView):
    permission_classes = [IsMunicipalStaff]

    def get(self, request):
        tenant = resolve_municipal_tenant(request)
        return Response(
            {
                "municipality": {"id": str(tenant.id), "name": tenant.name, "slug": tenant.slug},
                "posts_published": Post.objects.for_tenant(tenant).filter(status="published").count(),
                "events_total": Event.objects.for_tenant(tenant).count(),
                "opportunities_published": Opportunity.objects.for_tenant(tenant).filter(status="published").count(),
                "businesses_total": Business.objects.for_tenant(tenant).count(),
                "businesses_pending": Business.objects.for_tenant(tenant).filter(status="pending").count(),
                "offers_pending": Offer.objects.for_tenant(tenant).filter(status="pending").count(),
                "notifications_sent": Notification.objects.for_tenant(tenant).filter(status="sent").count(),
                "views_total": AnalyticsEvent.objects.filter(municipality=tenant).count(),
                "active_users": Membership.objects.filter(municipality=tenant, active=True).count(),
            }
        )


class MunicipalPostViewSet(BaseMunicipalViewSet):
    model_class = Post
    serializer_class = PostSerializer
    module_key = "official_posts"
    audit_prefix = "municipal.post"
    filterset_fields = ["status", "category", "department"]
    search_fields = ["title", "summary", "content"]

    def perform_create(self, serializer):
        tenant = resolve_municipal_tenant(self.request)
        published_at = timezone.now() if serializer.validated_data.get("status") == "published" else None
        instance = serializer.save(
            municipality=tenant,
            created_by=self.request.user,
            published_at=published_at,
        )
        record_audit(
            action="municipal.post.create",
            target_model="Post",
            target_id=str(instance.id),
            municipality=tenant,
            actor=self.request.user,
            metadata={"status": instance.status},
            request=self.request,
        )

    @action(detail=True, methods=["post"])
    def publish(self, request, pk=None):
        post = self.get_object()
        post.status = "published"
        post.published_at = timezone.now()
        post.save(update_fields=["status", "published_at", "updated_at"])
        record_audit(
            action="municipal.post.publish",
            target_model="Post",
            target_id=str(post.id),
            municipality=post.municipality,
            actor=request.user,
            request=request,
        )
        return Response(self.get_serializer(post).data)

    @action(detail=True, methods=["post"])
    def archive(self, request, pk=None):
        post = self.get_object()
        post.status = "archived"
        post.save(update_fields=["status", "updated_at"])
        record_audit(
            action="municipal.post.archive",
            target_model="Post",
            target_id=str(post.id),
            municipality=post.municipality,
            actor=request.user,
            request=request,
        )
        return Response(self.get_serializer(post).data)


class MunicipalEventViewSet(BaseMunicipalViewSet):
    model_class = Event
    serializer_class = EventSerializer
    module_key = "events"
    audit_prefix = "municipal.event"
    filterset_fields = ["status", "category", "is_free"]
    search_fields = ["title", "location", "organizer"]


class MunicipalOpportunityViewSet(BaseMunicipalViewSet):
    model_class = Opportunity
    serializer_class = OpportunitySerializer
    module_key = "opportunities"
    audit_prefix = "municipal.opportunity"
    filterset_fields = ["status", "category"]
    search_fields = ["title", "organization"]


class MunicipalTourismViewSet(BaseMunicipalViewSet):
    model_class = TourismPlace
    serializer_class = TourismPlaceSerializer
    module_key = "tourism"
    audit_prefix = "municipal.tourism"
    filterset_fields = ["status", "category"]
    search_fields = ["name", "address"]


class MunicipalBannerViewSet(BaseMunicipalViewSet):
    model_class = Banner
    serializer_class = BannerSerializer
    module_key = "official_posts"
    audit_prefix = "municipal.banner"


class MunicipalServiceViewSet(BaseMunicipalViewSet):
    """Telefones úteis e serviços municipais exibidos no aplicativo."""

    model_class = PublicService
    serializer_class = PublicServiceSerializer
    module_key = "official_posts"
    audit_prefix = "municipal.service"
    filterset_fields = ["status", "department"]
    search_fields = ["name", "department"]


class MunicipalBusinessViewSet(BaseMunicipalViewSet):
    model_class = Business
    serializer_class = BusinessSerializer
    module_key = "explore"
    audit_prefix = "municipal.business"
    filterset_fields = ["status", "category", "is_sponsored"]
    search_fields = ["name", "neighborhood"]

    @action(detail=True, methods=["post"])
    def approve(self, request, pk=None):
        biz = self.get_object()
        biz.status = "published"
        biz.save(update_fields=["status", "updated_at"])
        record_audit(
            action="municipal.business.approve",
            target_model="Business",
            target_id=str(biz.id),
            municipality=biz.municipality,
            actor=request.user,
            request=request,
        )
        return Response(self.get_serializer(biz).data)

    @action(detail=True, methods=["post"])
    def reject(self, request, pk=None):
        biz = self.get_object()
        biz.status = "rejected"
        biz.save(update_fields=["status", "updated_at"])
        record_audit(
            action="municipal.business.reject",
            target_model="Business",
            target_id=str(biz.id),
            municipality=biz.municipality,
            actor=request.user,
            request=request,
        )
        return Response(self.get_serializer(biz).data)


class MunicipalOfferViewSet(BaseMunicipalViewSet):
    model_class = Offer
    serializer_class = OfferSerializer
    module_key = "offers"
    audit_prefix = "municipal.offer"
    filterset_fields = ["status", "business", "is_sponsored"]

    def _check_business(self, serializer):
        business = serializer.validated_data.get("business")
        if business and business.municipality_id != resolve_municipal_tenant(self.request).id:
            raise PermissionDenied("Estabelecimento de outro município.")

    def perform_create(self, serializer):
        self._check_business(serializer)
        super().perform_create(serializer)

    def perform_update(self, serializer):
        self._check_business(serializer)
        super().perform_update(serializer)

    @action(detail=True, methods=["post"])
    def approve(self, request, pk=None):
        offer = self.get_object()
        offer.status = "published"
        offer.save(update_fields=["status", "updated_at"])
        record_audit(
            action="municipal.offer.approve",
            target_model="Offer",
            target_id=str(offer.id),
            municipality=offer.municipality,
            actor=request.user,
            request=request,
        )
        return Response(self.get_serializer(offer).data)

    @action(detail=True, methods=["post"])
    def reject(self, request, pk=None):
        offer = self.get_object()
        offer.status = "rejected"
        offer.save(update_fields=["status", "updated_at"])
        record_audit(
            action="municipal.offer.reject",
            target_model="Offer",
            target_id=str(offer.id),
            municipality=offer.municipality,
            actor=request.user,
            request=request,
        )
        return Response(self.get_serializer(offer).data)


class MunicipalAdvertisementViewSet(BaseMunicipalViewSet):
    model_class = Advertisement
    serializer_class = AdvertisementSerializer
    module_key = "advertising"
    audit_prefix = "municipal.ad"
    filterset_fields = ["status", "placement"]


class MunicipalNotificationViewSet(BaseMunicipalViewSet):
    model_class = Notification
    serializer_class = NotificationSerializer
    module_key = "notifications"
    audit_prefix = "municipal.notification"

    def perform_create(self, serializer):
        tenant = resolve_municipal_tenant(self.request)
        notif = serializer.save(municipality=tenant, status="queued")
        dispatch_push_notification_task.delay(str(notif.id))
        notif.refresh_from_db()
        record_audit(
            action="municipal.notification.dispatch",
            target_model="Notification",
            target_id=str(notif.id),
            municipality=tenant,
            actor=self.request.user,
            request=self.request,
        )


class IsMunicipalAdmin(IsMunicipalStaff):
    """Gestão de equipe é exclusiva do administrador municipal."""

    allowed_roles = (Role.MUNICIPAL_ADMIN,)


class MunicipalMemberViewSet(viewsets.ModelViewSet):
    permission_classes = [IsMunicipalAdmin]
    serializer_class = MembershipManageSerializer

    def get_queryset(self):
        tenant = resolve_municipal_tenant(self.request)
        return Membership.objects.select_related("user", "role").filter(municipality=tenant)

    def create(self, request, *args, **kwargs):
        tenant = resolve_municipal_tenant(request)
        email = (request.data.get("email") or "").strip().lower()
        name = (request.data.get("name") or "").strip()
        password = request.data.get("password") or ""
        role_code = request.data.get("role_code", Role.EDITOR)

        if role_code == Role.FRSX_ADMIN:
            raise PermissionDenied("Município não pode atribuir perfil FRSX Master.")

        if not email or "@" not in email:
            return Response({"detail": "Informe um e-mail válido."}, status=status.HTTP_400_BAD_REQUEST)

        existing = User.objects.filter(email=email).first()
        if existing and existing.is_frsx_master:
            raise PermissionDenied("Este usuário não pode ser vinculado pelo município.")
        if (not existing or not existing.has_usable_password()) and len(password) < 8:
            return Response(
                {"detail": "Defina uma senha inicial com pelo menos 8 caracteres."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        role = Role.objects.filter(code=role_code).first()
        if not role:
            return Response({"detail": "Perfil inválido."}, status=status.HTTP_400_BAD_REQUEST)

        user, _ = User.objects.get_or_create(
            email=email,
            defaults={"name": name or email.split("@")[0]},
        )
        if not user.has_usable_password():
            user.set_password(password)
            user.save(update_fields=["password"])

        membership, _ = Membership.objects.update_or_create(
            user=user,
            municipality=tenant,
            role=role,
            defaults={
                "department": request.data.get("department", ""),
                "allowed_modules": request.data.get("allowed_modules", []),
                "active": True,
            },
        )
        record_audit(
            action="municipal.member.assign",
            target_model="Membership",
            target_id=str(membership.id),
            municipality=tenant,
            actor=request.user,
            request=request,
        )
        return Response(self.get_serializer(membership).data, status=status.HTTP_201_CREATED)


class MunicipalAuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [IsMunicipalStaff]
    serializer_class = AuditLogSerializer

    def get_queryset(self):
        tenant = resolve_municipal_tenant(self.request)
        return AuditLog.objects.select_related("actor", "municipality").filter(municipality=tenant)
