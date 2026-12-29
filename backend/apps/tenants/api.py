from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.accounts.models import User
from apps.accounts.serializers import UserProfileSerializer
from apps.advertising.models import Advertisement
from apps.analytics.models import AnalyticsEvent
from apps.audit.models import AuditLog, record_audit
from apps.businesses.models import Business, Offer
from apps.common.serializers import (
    AppConfigurationSerializer,
    AuditLogSerializer,
    CommercialPlanSerializer,
    MunicipalitySerializer,
)
from apps.content.models import Post
from apps.events.models import Event
from apps.opportunities.models import Opportunity
from apps.permissions.guards import IsFRSXMaster
from apps.tenants.models import AppConfiguration, CommercialPlan, Municipality


class PublicTenantConfigView(APIView):
    """Returns white-label app configuration for the resolved tenant."""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        tenant = getattr(request, "tenant", None)
        if not tenant:
            tenant = Municipality.objects.filter(active=True).order_by("created_at").first()
        if not tenant:
            return Response({"detail": "Nenhum município ativo configurado."}, status=status.HTTP_404_NOT_FOUND)
        return Response(MunicipalitySerializer(tenant, context={"request": request}).data)


class MasterMunicipalityViewSet(viewsets.ModelViewSet):
    permission_classes = [IsFRSXMaster]
    serializer_class = MunicipalitySerializer
    queryset = Municipality.objects.select_related("plan", "app_config").all()
    search_fields = ["name", "slug", "state"]
    filterset_fields = ["active", "state", "is_demo"]

    def perform_create(self, serializer):
        municipality = serializer.save()
        AppConfiguration.objects.get_or_create(
            municipality=municipality,
            defaults={
                "app_name": f"TOCA {municipality.name}",
                "splash_bg_color": municipality.primary_color,
            },
        )
        record_audit(
            action="master.municipality.create",
            target_model="Municipality",
            target_id=str(municipality.id),
            municipality=municipality,
            actor=self.request.user,
            request=self.request,
        )

    def perform_update(self, serializer):
        municipality = serializer.save()
        record_audit(
            action="master.municipality.update",
            target_model="Municipality",
            target_id=str(municipality.id),
            municipality=municipality,
            actor=self.request.user,
            request=self.request,
        )

    @action(detail=True, methods=["get", "patch"], url_path="config")
    def app_config(self, request, pk=None):
        municipality = self.get_object()
        config, _ = AppConfiguration.objects.get_or_create(
            municipality=municipality,
            defaults={"app_name": f"TOCA {municipality.name}"},
        )
        if request.method == "GET":
            return Response(AppConfigurationSerializer(config).data)
        serializer = AppConfigurationSerializer(config, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        record_audit(
            action="master.municipality.update_config",
            target_model="AppConfiguration",
            target_id=str(config.id),
            municipality=municipality,
            actor=request.user,
            metadata={"updated_fields": list(request.data.keys())},
            request=request,
        )
        return Response(serializer.data)


class MasterCommercialPlanViewSet(viewsets.ModelViewSet):
    permission_classes = [IsFRSXMaster]
    serializer_class = CommercialPlanSerializer
    queryset = CommercialPlan.objects.all()


class MasterDashboardView(APIView):
    permission_classes = [IsFRSXMaster]

    def get(self, request):
        municipality_id = request.query_params.get("municipality")
        m_filter = {"municipality_id": municipality_id} if municipality_id else {}

        return Response(
            {
                "municipalities_total": Municipality.objects.count(),
                "municipalities_active": Municipality.objects.filter(active=True).count(),
                "users_total": User.objects.filter(is_active=True).count(),
                "events_published": Event.objects.filter(status="published", **m_filter).count(),
                "businesses_total": Business.objects.filter(**m_filter).count(),
                "offers_active": Offer.objects.filter(status="published", **m_filter).count(),
                "opportunities_published": Opportunity.objects.filter(status="published", **m_filter).count(),
                "official_posts_published": Post.objects.filter(status="published", **m_filter).count(),
                "active_campaigns": Advertisement.objects.filter(status="active", **m_filter).count(),
                "analytics_views": AnalyticsEvent.objects.filter(**m_filter).count(),
                "whatsapp_clicks": AnalyticsEvent.objects.filter(event_type="click_whatsapp", **m_filter).count(),
                "external_clicks": AnalyticsEvent.objects.filter(event_type="click_external", **m_filter).count(),
            }
        )


class MasterUsersViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [IsFRSXMaster]
    serializer_class = UserProfileSerializer
    queryset = User.objects.all()
    search_fields = ["name", "email"]


class MasterAuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [IsFRSXMaster]
    serializer_class = AuditLogSerializer
    queryset = AuditLog.objects.select_related("actor", "municipality").all()
    filterset_fields = ["municipality", "action", "target_model"]
