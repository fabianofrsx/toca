from datetime import date, timedelta
import pytest
from rest_framework.test import APIClient
from apps.accounts.models import User
from apps.audit.models import AuditLog
from apps.businesses.models import Business
from apps.permissions.models import Membership, Role
from apps.tenants.models import AppConfiguration, Municipality


@pytest.mark.django_db
class TestWorkflowsAndMasterAPI:
    def setup_method(self):
        self.client = APIClient()
        self.role_admin = Role.objects.create(code=Role.MUNICIPAL_ADMIN, name="Admin Municipal")
        self.role_merchant = Role.objects.create(code=Role.ADVERTISER, name="Comerciante")

        self.master = User.objects.create_superuser(
            email="master@frsx.com.br", password="MasterPassword123", name="FRSX Master"
        )
        self.uniao = Municipality.objects.create(
            name="União dos Palmares", slug="uniao-dos-palmares", state="AL", is_demo=True
        )
        AppConfiguration.objects.create(municipality=self.uniao, app_name="TOCA União")

        self.pref_admin = User.objects.create_user(
            email="pref@uniao.local", password="PrefPassword123", name="Prefeitura Admin"
        )
        Membership.objects.create(user=self.pref_admin, municipality=self.uniao, role=self.role_admin)

        self.merchant = User.objects.create_user(
            email="loja@uniao.local", password="LojaPassword123", name="Dono da Padaria"
        )
        Membership.objects.create(user=self.merchant, municipality=self.uniao, role=self.role_merchant)

    def test_fluxo_d_prefeitura_creates_and_publishes_official_post(self):
        self.client.force_authenticate(user=self.pref_admin)
        create_res = self.client.post(
            "/api/v1/municipal/posts/",
            {
                "title": "Mutirão de Limpeza no Bairro Centro",
                "summary": "Ação comunitária no sábado",
                "content": "Conteúdo completo do comunicado demonstrativo.",
                "category": "Serviços",
                "department": "Secretaria de Infraestrutura",
                "status": "draft",
            },
            format="json",
        )
        assert create_res.status_code == 201
        post_id = create_res.data["id"]

        # Not visible to public while draft
        pub_before = self.client.get("/api/v1/public/posts/", HTTP_X_TENANT_SLUG="uniao-dos-palmares")
        assert pub_before.data["count"] == 0

        # Publish
        pub_action = self.client.post(f"/api/v1/municipal/posts/{post_id}/publish/")
        assert pub_action.status_code == 200
        assert pub_action.data["status"] == "published"

        # Immediately appears in citizen public API & Home
        pub_after = self.client.get("/api/v1/public/posts/", HTTP_X_TENANT_SLUG="uniao-dos-palmares")
        assert pub_after.data["count"] == 1
        assert pub_after.data["results"][0]["title"] == "Mutirão de Limpeza no Bairro Centro"

        # Audit log recorded
        assert AuditLog.objects.filter(action="municipal.post.publish", target_id=post_id).exists()

    def test_fluxo_e_merchant_submits_offer_and_admin_approves(self):
        biz = Business.objects.create(
            municipality=self.uniao,
            owner=self.merchant,
            name="Padaria Serra Dourada",
            address="Centro, 123",
            status="published",
        )

        # Merchant submits offer -> pending
        self.client.force_authenticate(user=self.merchant)
        offer_res = self.client.post(
            "/api/v1/merchant/offers/",
            {
                "business": str(biz.id),
                "title": "Pão de Queijo em Dobro",
                "description": "Na compra de um cappuccino, leve 2 pães de queijo.",
                "highlight_badge": "2x1",
                "valid_until": (date.today() + timedelta(days=7)).isoformat(),
            },
            format="json",
        )
        assert offer_res.status_code == 201
        assert offer_res.data["status"] == "pending"
        offer_id = offer_res.data["id"]

        # Invisible in public API before approval
        pub_offers_before = self.client.get("/api/v1/public/offers/", HTTP_X_TENANT_SLUG="uniao-dos-palmares")
        assert pub_offers_before.data["count"] == 0

        # Municipal admin approves
        self.client.force_authenticate(user=self.pref_admin)
        approve_res = self.client.post(f"/api/v1/municipal/offers/{offer_id}/approve/")
        assert approve_res.status_code == 200
        assert approve_res.data["status"] == "published"

        # Visible in citizen app API
        pub_offers_after = self.client.get("/api/v1/public/offers/", HTTP_X_TENANT_SLUG="uniao-dos-palmares")
        assert pub_offers_after.data["count"] == 1
        assert pub_offers_after.data["results"][0]["title"] == "Pão de Queijo em Dobro"

    def test_master_creates_municipality_configures_whitelabel_and_openapi_schema_loads(self):
        self.client.force_authenticate(user=self.master)
        mun_res = self.client.post(
            "/api/v1/master/municipalities/",
            {
                "name": "Penedo Piloto",
                "slug": "penedo-piloto",
                "state": "AL",
                "logo_text": "PN",
                "primary_color": "#15803D",
            },
            format="json",
        )
        assert mun_res.status_code == 201
        mun_id = mun_res.data["id"]

        cfg_res = self.client.patch(
            f"/api/v1/master/municipalities/{mun_id}/config/",
            {"app_name": "Penedo Conectada", "enabled_modules": ["explore", "events", "tourism"]},
            format="json",
        )
        assert cfg_res.status_code == 200
        assert cfg_res.data["app_name"] == "Penedo Conectada"

        # Public config reflects white-label settings
        self.client.force_authenticate(user=None)
        pub_cfg = self.client.get("/api/v1/public/config/", HTTP_X_TENANT_SLUG="penedo-piloto")
        assert pub_cfg.status_code == 200
        assert pub_cfg.data["primary_color"] == "#15803D"
        assert pub_cfg.data["app_config"]["app_name"] == "Penedo Conectada"

        # OpenAPI schema and health endpoints
        assert self.client.get("/health/").status_code == 200
        assert self.client.get("/api/schema/").status_code == 200
