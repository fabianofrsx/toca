from rest_framework import permissions, status, viewsets
from rest_framework.exceptions import NotFound
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.analytics.models import AnalyticsEvent, Favorite
from apps.businesses.models import Business, Offer
from apps.common.serializers import (
    AnalyticsEventSerializer,
    BannerSerializer,
    BusinessSerializer,
    DeviceTokenSerializer,
    EventSerializer,
    FavoriteSerializer,
    MunicipalitySerializer,
    NotificationSerializer,
    OfferSerializer,
    OpportunitySerializer,
    PostSerializer,
    PublicServiceSerializer,
    TourismPlaceSerializer,
)
from apps.content.models import Banner, Post
from apps.events.models import Event
from apps.notifications.models import DeviceToken, Notification
from apps.opportunities.models import Opportunity
from apps.public_services.models import PublicService
from apps.tenants.models import Municipality
from apps.tourism.models import TourismPlace


def get_public_tenant(request) -> Municipality:
    tenant = getattr(request, "tenant", None)
    if tenant is None:
        tenant = Municipality.objects.filter(active=True).order_by("created_at").first()
    if tenant is None:
        raise NotFound("Município não encontrado ou inativo.")
    return tenant


class PublicHomeView(APIView):
    """Aggregated Home payload scoped strictly to the resolved active tenant."""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        tenant = get_public_tenant(request)
        ctx = {"request": request}
        config = getattr(tenant, "app_config", None)
        enabled = set(config.enabled_modules) if config else set()

        return Response(
            {
                "municipality": MunicipalitySerializer(tenant, context=ctx).data,
                "banners": BannerSerializer(
                    Banner.objects.for_tenant(tenant).filter(active=True)[:8],
                    many=True,
                    context=ctx,
                ).data,
                "events": EventSerializer(
                    Event.objects.for_tenant(tenant).filter(status="published")[:6],
                    many=True,
                    context=ctx,
                ).data
                if (not enabled or "events" in enabled)
                else [],
                "offers": OfferSerializer(
                    Offer.objects.for_tenant(tenant).filter(status="published")[:6],
                    many=True,
                    context=ctx,
                ).data
                if (not enabled or "offers" in enabled)
                else [],
                "opportunities": OpportunitySerializer(
                    Opportunity.objects.for_tenant(tenant).filter(status="published")[:6],
                    many=True,
                    context=ctx,
                ).data
                if (not enabled or "opportunities" in enabled)
                else [],
                "official_posts": PostSerializer(
                    Post.objects.for_tenant(tenant).filter(status="published")[:5],
                    many=True,
                    context=ctx,
                ).data
                if (not enabled or "official_posts" in enabled)
                else [],
                "tourism": TourismPlaceSerializer(
                    TourismPlace.objects.for_tenant(tenant).filter(status="published")[:6],
                    many=True,
                    context=ctx,
                ).data
                if (not enabled or "tourism" in enabled)
                else [],
            }
        )


class BasePublicReadOnlyViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [permissions.AllowAny]
    model_class = None

    def get_queryset(self):
        tenant = get_public_tenant(self.request)
        return self.model_class.objects.for_tenant(tenant).filter(status="published")


class PublicBusinessViewSet(BasePublicReadOnlyViewSet):
    model_class = Business
    serializer_class = BusinessSerializer
    filterset_fields = ["category", "neighborhood", "is_sponsored"]
    search_fields = ["name", "description", "category", "neighborhood", "address"]


class PublicOfferViewSet(BasePublicReadOnlyViewSet):
    model_class = Offer
    serializer_class = OfferSerializer
    filterset_fields = ["business", "is_sponsored"]
    search_fields = ["title", "description", "business__name"]


class PublicEventViewSet(BasePublicReadOnlyViewSet):
    model_class = Event
    serializer_class = EventSerializer
    filterset_fields = ["category", "is_free", "is_sponsored"]
    search_fields = ["title", "description", "location", "category"]


class PublicOpportunityViewSet(BasePublicReadOnlyViewSet):
    model_class = Opportunity
    serializer_class = OpportunitySerializer
    filterset_fields = ["category"]
    search_fields = ["title", "description", "organization", "category"]


class PublicPostViewSet(BasePublicReadOnlyViewSet):
    model_class = Post
    serializer_class = PostSerializer
    filterset_fields = ["category", "department"]
    search_fields = ["title", "summary", "content", "department"]


class PublicTourismViewSet(BasePublicReadOnlyViewSet):
    model_class = TourismPlace
    serializer_class = TourismPlaceSerializer
    filterset_fields = ["category"]
    search_fields = ["name", "description", "category", "address"]


class PublicServiceViewSet(BasePublicReadOnlyViewSet):
    model_class = PublicService
    serializer_class = PublicServiceSerializer
    filterset_fields = ["department"]
    search_fields = ["name", "description", "department"]


class PublicNotificationViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [permissions.AllowAny]
    serializer_class = NotificationSerializer

    def get_queryset(self):
        tenant = get_public_tenant(self.request)
        return Notification.objects.for_tenant(tenant).filter(status="sent")


class DeviceTokenRegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        tenant = get_public_tenant(request)
        serializer = DeviceTokenSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        token_obj, _ = DeviceToken.objects.update_or_create(
            token=serializer.validated_data["token"],
            defaults={
                "municipality": tenant,
                "user": request.user if request.user.is_authenticated else None,
                "platform": serializer.validated_data.get("platform", "android"),
                "preferences": serializer.validated_data.get("preferences", {}),
                "active": True,
            },
        )
        return Response(DeviceTokenSerializer(token_obj).data, status=status.HTTP_201_CREATED)


class CitizenFavoriteViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = FavoriteSerializer
    http_method_names = ["get", "post", "delete"]

    def get_queryset(self):
        tenant = get_public_tenant(self.request)
        return Favorite.objects.filter(municipality=tenant, user=self.request.user)

    def perform_create(self, serializer):
        tenant = get_public_tenant(self.request)
        Favorite.objects.get_or_create(
            municipality=tenant,
            user=self.request.user,
            entity_type=serializer.validated_data["entity_type"],
            entity_id=serializer.validated_data["entity_id"],
        )


class PublicAnalyticsTrackView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        tenant = get_public_tenant(request)
        serializer = AnalyticsEventSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        event = AnalyticsEvent.objects.create(
            municipality=tenant,
            event_type=serializer.validated_data["event_type"],
            entity_type=serializer.validated_data.get("entity_type", ""),
            entity_id=serializer.validated_data.get("entity_id", ""),
            metadata=serializer.validated_data.get("metadata", {}),
        )
        return Response(AnalyticsEventSerializer(event).data, status=status.HTTP_201_CREATED)
