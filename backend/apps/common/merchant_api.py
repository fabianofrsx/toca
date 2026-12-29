from rest_framework import viewsets
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.advertising.models import Advertisement
from apps.analytics.models import AnalyticsEvent
from apps.audit.models import record_audit
from apps.businesses.models import Business, Offer
from apps.common.serializers import (
    AdvertisementSerializer,
    BusinessSerializer,
    OfferSerializer,
)
from apps.permissions.guards import IsMerchantUser
from apps.tenants.models import Municipality


def resolve_merchant_tenant(request) -> Municipality:
    if hasattr(request, "active_tenant") and request.active_tenant:
        return request.active_tenant
    if request.user.is_frsx_master:
        slug = (request.headers.get("X-Tenant-Slug") or "").strip().lower()
        tenant = Municipality.objects.filter(slug=slug, active=True).first() if slug else None
        if tenant:
            return tenant
    raise PermissionDenied("Município não resolvido para este comerciante.")


class MerchantDashboardView(APIView):
    permission_classes = [IsMerchantUser]

    def get(self, request):
        tenant = resolve_merchant_tenant(request)
        businesses = Business.objects.for_tenant(tenant).filter(owner=request.user)
        biz_ids = [str(b.id) for b in businesses]
        offer_ids = [
            str(o.id)
            for o in Offer.objects.for_tenant(tenant).filter(business__owner=request.user)
        ]

        return Response(
            {
                "businesses_count": len(biz_ids),
                "offers_count": len(offer_ids),
                "business_views": AnalyticsEvent.objects.filter(
                    municipality=tenant, event_type="view_business", entity_id__in=biz_ids
                ).count(),
                "offer_views": AnalyticsEvent.objects.filter(
                    municipality=tenant, event_type="view_offer", entity_id__in=offer_ids
                ).count(),
                "whatsapp_clicks": AnalyticsEvent.objects.filter(
                    municipality=tenant, event_type="click_whatsapp", entity_id__in=biz_ids
                ).count(),
                "maps_clicks": AnalyticsEvent.objects.filter(
                    municipality=tenant, event_type="click_maps", entity_id__in=biz_ids
                ).count(),
                "active_campaigns": Advertisement.objects.for_tenant(tenant)
                .filter(advertiser=request.user, status="active")
                .count(),
            }
        )


class MerchantBusinessViewSet(viewsets.ModelViewSet):
    permission_classes = [IsMerchantUser]
    serializer_class = BusinessSerializer

    def get_queryset(self):
        tenant = resolve_merchant_tenant(self.request)
        return Business.objects.for_tenant(tenant).filter(owner=self.request.user)

    def perform_create(self, serializer):
        tenant = resolve_merchant_tenant(self.request)
        # Merchants cannot self-approve or self-sponsor (Spec 7)
        biz = serializer.save(
            municipality=tenant,
            owner=self.request.user,
            status="pending",
            is_sponsored=False,
        )
        record_audit(
            action="merchant.business.create",
            target_model="Business",
            target_id=str(biz.id),
            municipality=tenant,
            actor=self.request.user,
            request=self.request,
        )


    def perform_update(self, serializer):
        instance = serializer.instance
        # O comerciante não altera aprovação nem patrocínio; recusado volta para análise.
        serializer.save(
            municipality=instance.municipality,
            owner=instance.owner,
            status="pending" if instance.status == "rejected" else instance.status,
            is_sponsored=instance.is_sponsored,
        )


class MerchantOfferViewSet(viewsets.ModelViewSet):
    permission_classes = [IsMerchantUser]
    serializer_class = OfferSerializer

    def get_queryset(self):
        tenant = resolve_merchant_tenant(self.request)
        return Offer.objects.for_tenant(tenant).filter(business__owner=self.request.user)

    def perform_create(self, serializer):
        tenant = resolve_merchant_tenant(self.request)
        business = serializer.validated_data["business"]
        if business.municipality_id != tenant.id or business.owner_id != self.request.user.id:
            raise PermissionDenied("Você só pode publicar ofertas para sua própria empresa neste município.")
        # Fluxo E: merchant offer always starts as pending for manual approval
        offer = serializer.save(
            municipality=tenant,
            status="pending",
            is_sponsored=False,
        )
        record_audit(
            action="merchant.offer.submit",
            target_model="Offer",
            target_id=str(offer.id),
            municipality=tenant,
            actor=self.request.user,
            request=self.request,
        )


    def perform_update(self, serializer):
        instance = serializer.instance
        business = serializer.validated_data.get("business", instance.business)
        if business.owner_id != self.request.user.id or business.municipality_id != instance.municipality_id:
            raise PermissionDenied("Você só pode publicar ofertas para sua própria empresa neste município.")
        # Oferta alterada volta para aprovação.
        serializer.save(
            municipality=instance.municipality,
            status="pending",
            is_sponsored=instance.is_sponsored,
        )


class MerchantAdvertisementViewSet(viewsets.ModelViewSet):
    permission_classes = [IsMerchantUser]
    serializer_class = AdvertisementSerializer

    def get_queryset(self):
        tenant = resolve_merchant_tenant(self.request)
        return Advertisement.objects.for_tenant(tenant).filter(advertiser=self.request.user)

    def perform_create(self, serializer):
        tenant = resolve_merchant_tenant(self.request)
        ad = serializer.save(
            municipality=tenant,
            advertiser=self.request.user,
            status="pending",
        )
        record_audit(
            action="merchant.ad.request",
            target_model="Advertisement",
            target_id=str(ad.id),
            municipality=tenant,
            actor=self.request.user,
            request=self.request,
        )

    def perform_update(self, serializer):
        instance = serializer.instance
        serializer.save(
            municipality=instance.municipality,
            advertiser=instance.advertiser,
            status="pending",
        )
