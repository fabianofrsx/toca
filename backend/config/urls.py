from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularRedocView, SpectacularSwaggerView
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from apps.accounts.views import LoginView, MeView, PasswordResetRequestView, RegisterView
from apps.common.merchant_api import (
    MerchantAdvertisementViewSet,
    MerchantBusinessViewSet,
    MerchantDashboardView,
    MerchantOfferViewSet,
)
from apps.common.municipal_api import (
    MunicipalAdvertisementViewSet,
    MunicipalAuditLogViewSet,
    MunicipalBannerViewSet,
    MunicipalBusinessViewSet,
    MunicipalDashboardView,
    MunicipalEventViewSet,
    MunicipalMemberViewSet,
    MunicipalNotificationViewSet,
    MunicipalOfferViewSet,
    MunicipalOpportunityViewSet,
    MunicipalPostViewSet,
    MunicipalServiceViewSet,
    MunicipalTourismViewSet,
)
from apps.common.public_api import (
    CitizenFavoriteViewSet,
    DeviceTokenRegisterView,
    PublicAnalyticsTrackView,
    PublicBusinessViewSet,
    PublicEventViewSet,
    PublicHomeView,
    PublicNotificationViewSet,
    PublicOfferViewSet,
    PublicOpportunityViewSet,
    PublicPostViewSet,
    PublicServiceViewSet,
    PublicTourismViewSet,
)
from apps.tenants.api import (
    MasterAuditLogViewSet,
    MasterCommercialPlanViewSet,
    MasterDashboardView,
    MasterMunicipalityViewSet,
    MasterUsersViewSet,
    PublicTenantConfigView,
)


def health_check(_request):
    return JsonResponse({"status": "ok", "service": "toca-backend", "version": "1.0.0-mvp"})


public_router = DefaultRouter()
public_router.register("businesses", PublicBusinessViewSet, basename="public-businesses")
public_router.register("offers", PublicOfferViewSet, basename="public-offers")
public_router.register("events", PublicEventViewSet, basename="public-events")
public_router.register("opportunities", PublicOpportunityViewSet, basename="public-opportunities")
public_router.register("posts", PublicPostViewSet, basename="public-posts")
public_router.register("tourism", PublicTourismViewSet, basename="public-tourism")
public_router.register("services", PublicServiceViewSet, basename="public-services")
public_router.register("notifications", PublicNotificationViewSet, basename="public-notifications")

citizen_router = DefaultRouter()
citizen_router.register("favorites", CitizenFavoriteViewSet, basename="citizen-favorites")

master_router = DefaultRouter()
master_router.register("municipalities", MasterMunicipalityViewSet, basename="master-municipalities")
master_router.register("plans", MasterCommercialPlanViewSet, basename="master-plans")
master_router.register("users", MasterUsersViewSet, basename="master-users")
master_router.register("audit-logs", MasterAuditLogViewSet, basename="master-audit-logs")

municipal_router = DefaultRouter()
municipal_router.register("posts", MunicipalPostViewSet, basename="municipal-posts")
municipal_router.register("events", MunicipalEventViewSet, basename="municipal-events")
municipal_router.register("opportunities", MunicipalOpportunityViewSet, basename="municipal-opportunities")
municipal_router.register("tourism", MunicipalTourismViewSet, basename="municipal-tourism")
municipal_router.register("services", MunicipalServiceViewSet, basename="municipal-services")
municipal_router.register("banners", MunicipalBannerViewSet, basename="municipal-banners")
municipal_router.register("businesses", MunicipalBusinessViewSet, basename="municipal-businesses")
municipal_router.register("offers", MunicipalOfferViewSet, basename="municipal-offers")
municipal_router.register("advertisements", MunicipalAdvertisementViewSet, basename="municipal-ads")
municipal_router.register("notifications", MunicipalNotificationViewSet, basename="municipal-notifications")
municipal_router.register("members", MunicipalMemberViewSet, basename="municipal-members")
municipal_router.register("audit-logs", MunicipalAuditLogViewSet, basename="municipal-audit-logs")

merchant_router = DefaultRouter()
merchant_router.register("businesses", MerchantBusinessViewSet, basename="merchant-businesses")
merchant_router.register("offers", MerchantOfferViewSet, basename="merchant-offers")
merchant_router.register("advertisements", MerchantAdvertisementViewSet, basename="merchant-ads")

urlpatterns = [
    path("health/", health_check, name="health"),
    path("django-admin/", admin.site.urls),
    # Auth & LGPD Account Endpoints
    path("api/v1/auth/register/", RegisterView.as_view(), name="auth-register"),
    path("api/v1/auth/login/", LoginView.as_view(), name="auth-login"),
    path("api/v1/auth/refresh/", TokenRefreshView.as_view(), name="auth-refresh"),
    path("api/v1/auth/me/", MeView.as_view(), name="auth-me"),
    path("api/v1/auth/password-reset/", PasswordResetRequestView.as_view(), name="auth-password-reset"),
    # Public Citizen API
    path("api/v1/public/config/", PublicTenantConfigView.as_view(), name="public-config"),
    path("api/v1/public/home/", PublicHomeView.as_view(), name="public-home"),
    path("api/v1/public/device-tokens/", DeviceTokenRegisterView.as_view(), name="public-device-tokens"),
    path("api/v1/public/analytics/track/", PublicAnalyticsTrackView.as_view(), name="public-analytics-track"),
    path("api/v1/public/", include(public_router.urls)),
    # Authenticated Citizen API
    path("api/v1/citizen/", include(citizen_router.urls)),
    # FRSX Master Panel API
    path("api/v1/master/dashboard/", MasterDashboardView.as_view(), name="master-dashboard"),
    path("api/v1/master/", include(master_router.urls)),
    # Prefeitura Municipal Panel API
    path("api/v1/municipal/dashboard/", MunicipalDashboardView.as_view(), name="municipal-dashboard"),
    path("api/v1/municipal/", include(municipal_router.urls)),
    # Comerciante / Anunciante Panel API
    path("api/v1/merchant/dashboard/", MerchantDashboardView.as_view(), name="merchant-dashboard"),
    path("api/v1/merchant/", include(merchant_router.urls)),
]

if settings.ENABLE_API_DOCS:
    urlpatterns += [
        path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
        path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
        path("api/redoc/", SpectacularRedocView.as_view(url_name="schema"), name="redoc"),
    ]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
