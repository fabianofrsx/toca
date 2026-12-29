from rest_framework import serializers
from apps.advertising.models import Advertisement
from apps.analytics.models import AnalyticsEvent, Favorite
from apps.audit.models import AuditLog
from apps.businesses.models import Business, BusinessImage, Offer
from apps.content.models import Banner, Category, Post
from apps.events.models import Event
from apps.notifications.models import DeviceToken, Notification
from apps.opportunities.models import Opportunity
from apps.permissions.models import Membership, Role
from apps.public_services.models import PublicService
from apps.tenants.models import AppConfiguration, CommercialPlan, Municipality
from apps.tourism.models import TourismPlace


class CommercialPlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = CommercialPlan
        fields = "__all__"


class AppConfigurationSerializer(serializers.ModelSerializer):
    class Meta:
        model = AppConfiguration
        exclude = ["municipality"]


class MunicipalitySerializer(serializers.ModelSerializer):
    app_config = AppConfigurationSerializer(read_only=True)
    plan_name = serializers.CharField(source="plan.name", read_only=True, default=None)

    class Meta:
        model = Municipality
        fields = [
            "id",
            "name",
            "slug",
            "state",
            "logo",
            "logo_text",
            "primary_color",
            "secondary_color",
            "active",
            "plan",
            "plan_name",
            "is_demo",
            "app_config",
            "created_at",
            "updated_at",
        ]


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "domain", "name", "slug", "active", "is_demo"]


class BannerSerializer(serializers.ModelSerializer):
    resolved_image_url = serializers.SerializerMethodField()

    class Meta:
        model = Banner
        fields = [
            "id",
            "title",
            "subtitle",
            "cta_label",
            "image",
            "image_url",
            "resolved_image_url",
            "destination_type",
            "destination_path",
            "is_sponsored",
            "order",
            "active",
            "start_date",
            "end_date",
            "is_demo",
        ]

    def get_resolved_image_url(self, obj):
        if obj.image:
            request = self.context.get("request")
            return request.build_absolute_uri(obj.image.url) if request else obj.image.url
        return obj.image_url


class PostSerializer(serializers.ModelSerializer):
    resolved_cover_image = serializers.SerializerMethodField()

    class Meta:
        model = Post
        fields = [
            "id",
            "title",
            "summary",
            "content",
            "category",
            "department",
            "cover_image",
            "cover_image_url",
            "resolved_cover_image",
            "attachments",
            "status",
            "scheduled_for",
            "published_at",
            "is_demo",
            "created_at",
            "updated_at",
        ]

    def get_resolved_cover_image(self, obj):
        if obj.cover_image:
            request = self.context.get("request")
            return request.build_absolute_uri(obj.cover_image.url) if request else obj.cover_image.url
        return obj.cover_image_url


class EventSerializer(serializers.ModelSerializer):
    resolved_cover_image = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = [
            "id",
            "title",
            "description",
            "cover_image",
            "cover_image_url",
            "resolved_cover_image",
            "gallery",
            "category",
            "start_date",
            "end_date",
            "location",
            "address",
            "organizer",
            "registration_url",
            "latitude",
            "longitude",
            "is_free",
            "is_sponsored",
            "status",
            "is_demo",
            "created_at",
        ]

    def get_resolved_cover_image(self, obj):
        if obj.cover_image:
            request = self.context.get("request")
            return request.build_absolute_uri(obj.cover_image.url) if request else obj.cover_image.url
        return obj.cover_image_url


class BusinessImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = BusinessImage
        fields = ["id", "business", "image", "caption", "order"]


class OfferSerializer(serializers.ModelSerializer):
    business_name = serializers.CharField(source="business.name", read_only=True)
    resolved_image_url = serializers.SerializerMethodField()

    class Meta:
        model = Offer
        fields = [
            "id",
            "business",
            "business_name",
            "title",
            "description",
            "highlight_badge",
            "image",
            "image_url",
            "resolved_image_url",
            "valid_until",
            "is_sponsored",
            "status",
            "is_demo",
            "created_at",
        ]

    def get_resolved_image_url(self, obj):
        if obj.image:
            request = self.context.get("request")
            return request.build_absolute_uri(obj.image.url) if request else obj.image.url
        return obj.image_url


class BusinessSerializer(serializers.ModelSerializer):
    images = BusinessImageSerializer(many=True, read_only=True)
    offers = serializers.SerializerMethodField()
    resolved_cover_image = serializers.SerializerMethodField()

    class Meta:
        model = Business
        fields = [
            "id",
            "owner",
            "name",
            "description",
            "category",
            "logo",
            "cover_image",
            "cover_image_url",
            "resolved_cover_image",
            "address",
            "neighborhood",
            "phone",
            "whatsapp",
            "instagram",
            "website",
            "opening_hours",
            "latitude",
            "longitude",
            "is_sponsored",
            "status",
            "is_demo",
            "images",
            "offers",
            "created_at",
        ]
        read_only_fields = ["owner"]

    def get_offers(self, obj):
        published = obj.offers.filter(status="published", is_deleted=False)
        return OfferSerializer(published, many=True, context=self.context).data

    def get_resolved_cover_image(self, obj):
        if obj.cover_image:
            request = self.context.get("request")
            return request.build_absolute_uri(obj.cover_image.url) if request else obj.cover_image.url
        return obj.cover_image_url


class OpportunitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Opportunity
        extra_kwargs = {"application_url": {"required": False, "allow_blank": True}}
        fields = [
            "id",
            "title",
            "description",
            "organization",
            "category",
            "requirements",
            "benefits",
            "deadline",
            "location",
            "application_url",
            "contact",
            "status",
            "is_demo",
            "created_at",
        ]


class TourismPlaceSerializer(serializers.ModelSerializer):
    resolved_cover_image = serializers.SerializerMethodField()

    class Meta:
        model = TourismPlace
        fields = [
            "id",
            "name",
            "category",
            "short_description",
            "description",
            "cover_image",
            "cover_image_url",
            "resolved_cover_image",
            "gallery",
            "address",
            "opening_hours",
            "access_info",
            "contact",
            "latitude",
            "longitude",
            "status",
            "is_demo",
        ]

    def get_resolved_cover_image(self, obj):
        if obj.cover_image:
            request = self.context.get("request")
            return request.build_absolute_uri(obj.cover_image.url) if request else obj.cover_image.url
        return obj.cover_image_url


class PublicServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = PublicService
        fields = [
            "id",
            "name",
            "description",
            "department",
            "address",
            "phone",
            "opening_hours",
            "service_url",
            "status",
            "is_demo",
        ]


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = [
            "id",
            "title",
            "body",
            "category",
            "destination_path",
            "sent_at",
            "status",
            "is_demo",
            "created_at",
        ]


class DeviceTokenSerializer(serializers.ModelSerializer):
    class Meta:
        model = DeviceToken
        fields = ["id", "token", "platform", "preferences", "active"]


class AdvertisementSerializer(serializers.ModelSerializer):
    class Meta:
        model = Advertisement
        extra_kwargs = {"destination_url": {"required": False, "allow_blank": True}}
        fields = [
            "id",
            "advertiser",
            "title",
            "image",
            "image_url",
            "destination_url",
            "placement",
            "start_date",
            "end_date",
            "status",
            "is_demo",
            "created_at",
        ]
        read_only_fields = ["advertiser"]


class FavoriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Favorite
        fields = ["id", "entity_type", "entity_id", "created_at"]


class AnalyticsEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = AnalyticsEvent
        fields = ["id", "event_type", "entity_type", "entity_id", "metadata", "created_at"]


class AuditLogSerializer(serializers.ModelSerializer):
    actor_email = serializers.CharField(source="actor.email", read_only=True, default=None)
    municipality_name = serializers.CharField(source="municipality.name", read_only=True, default=None)

    class Meta:
        model = AuditLog
        fields = [
            "id",
            "municipality",
            "municipality_name",
            "actor",
            "actor_email",
            "action",
            "target_model",
            "target_id",
            "metadata",
            "ip_address",
            "created_at",
        ]


class MembershipManageSerializer(serializers.ModelSerializer):
    user_email = serializers.EmailField(source="user.email", read_only=True)
    user_name = serializers.CharField(source="user.name", read_only=True)
    role_code = serializers.SlugRelatedField(
        source="role",
        slug_field="code",
        queryset=Role.objects.all(),
    )

    class Meta:
        model = Membership
        fields = [
            "id",
            "user",
            "user_email",
            "user_name",
            "municipality",
            "role_code",
            "department",
            "allowed_modules",
            "active",
            "created_at",
        ]
        read_only_fields = ["municipality", "created_at"]
