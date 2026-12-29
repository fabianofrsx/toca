from datetime import date, timedelta
import pytest
from django.utils import timezone
from rest_framework.test import APIClient
from apps.accounts.models import User
from apps.businesses.models import Business, Offer
from apps.content.models import Post
from apps.events.models import Event
from apps.permissions.models import Membership, Role
from apps.tenants.models import AppConfiguration, Municipality


@pytest.mark.django_db
class TestMultiTenantIsolation:
    def setup_method(self):
        self.client = APIClient()
        self.role_admin = Role.objects.create(code=Role.MUNICIPAL_ADMIN, name="Admin Municipal")
        self.role_editor = Role.objects.create(code=Role.EDITOR, name="Editor")
        self.role_advertiser = Role.objects.create(code=Role.ADVERTISER, name="Comerciante")

        self.city_a = Municipality.objects.create(name="União dos Palmares", slug="uniao-dos-palmares", state="AL")
        self.city_b = Municipality.objects.create(name="Maceió Demo", slug="maceio-demo", state="AL")
        AppConfiguration.objects.create(municipality=self.city_a, app_name="TOCA União")
        AppConfiguration.objects.create(municipality=self.city_b, app_name="TOCA Maceió")

        self.admin_a = User.objects.create_user(email="admin@a.local", password="Password123", name="Admin A")
        self.admin_b = User.objects.create_user(email="admin@b.local", password="Password123", name="Admin B")
        Membership.objects.create(user=self.admin_a, municipality=self.city_a, role=self.role_admin)
        Membership.objects.create(user=self.admin_b, municipality=self.city_b, role=self.role_admin)

        self.post_a = Post.objects.create(
            municipality=self.city_a, title="Comunicado Cidade A", content="Corpo A", status="published"
        )
        self.post_b = Post.objects.create(
            municipality=self.city_b, title="Comunicado Cidade B", content="Corpo B", status="published"
        )

    def test_municipal_admin_cannot_read_or_modify_other_municipality_data(self):
        self.client.force_authenticate(user=self.admin_a)

        # Listing only returns City A posts
        res = self.client.get("/api/v1/municipal/posts/")
        assert res.status_code == 200
        titles = [item["title"] for item in res.data["results"]]
        assert titles == ["Comunicado Cidade A"]

        # Direct detail GET/PATCH/DELETE on City B object returns 404 (strictly scoped)
        assert self.client.get(f"/api/v1/municipal/posts/{self.post_b.id}/").status_code == 404
        assert (
            self.client.patch(
                f"/api/v1/municipal/posts/{self.post_b.id}/", {"title": "Hacked"}
            ).status_code
            == 404
        )
        assert self.client.delete(f"/api/v1/municipal/posts/{self.post_b.id}/").status_code == 404

        # Forging X-Tenant-Slug for City B is blocked with 403
        res_forged_header = self.client.get(
            "/api/v1/municipal/posts/", HTTP_X_TENANT_SLUG="maceio-demo"
        )
        assert res_forged_header.status_code == 403

        # Forging municipality ID in query params or payload is blocked with 403
        res_forged_query = self.client.get(
            f"/api/v1/municipal/posts/?municipality={self.city_b.id}"
        )
        assert res_forged_query.status_code == 403

        res_forged_body = self.client.post(
            "/api/v1/municipal/posts/",
            {"title": "Tentativa cruzada", "content": "X", "municipality": str(self.city_b.id)},
            format="json",
        )
        assert res_forged_body.status_code == 403

    def test_secretariat_editor_restricted_to_allowed_modules(self):
        editor_culture = User.objects.create_user(
            email="cultura@a.local", password="Password123", name="Secretaria Cultura"
        )
        Membership.objects.create(
            user=editor_culture,
            municipality=self.city_a,
            role=self.role_editor,
            department="Cultura",
            allowed_modules=["events"],
        )
        self.client.force_authenticate(user=editor_culture)

        # Allowed module: events
        res_ok = self.client.post(
            "/api/v1/municipal/events/",
            {
                "title": "Sarau na Praça",
                "description": "Cultura local",
                "start_date": (timezone.now() + timedelta(days=2)).isoformat(),
                "location": "Praça Central",
                "status": "published",
            },
            format="json",
        )
        assert res_ok.status_code == 201
        assert Event.objects.filter(municipality=self.city_a, title="Sarau na Praça").exists()

        # Unauthorized module: official_posts
        res_denied = self.client.get("/api/v1/municipal/posts/")
        assert res_denied.status_code == 403

    def test_merchant_isolated_by_owner_and_tenant_and_cannot_self_approve(self):
        merchant_a = User.objects.create_user(email="loja@a.local", password="Password123", name="Loja A")
        merchant_other = User.objects.create_user(email="loja2@a.local", password="Password123", name="Loja 2")
        Membership.objects.create(user=merchant_a, municipality=self.city_a, role=self.role_advertiser)
        Membership.objects.create(user=merchant_other, municipality=self.city_a, role=self.role_advertiser)

        biz_other = Business.objects.create(
            municipality=self.city_a,
            owner=merchant_other,
            name="Padaria Concorrente",
            address="Rua 1",
            status="published",
        )
        biz_city_b = Business.objects.create(
            municipality=self.city_b,
            owner=merchant_a,
            name="Filial Cidade B",
            address="Rua 2",
            status="published",
        )

        self.client.force_authenticate(user=merchant_a)

        # Creating own business forces pending status & non-sponsored
        res_create = self.client.post(
            "/api/v1/merchant/businesses/",
            {
                "name": "Café do Bairro",
                "address": "Centro, 10",
                "status": "published",
                "is_sponsored": True,
            },
            format="json",
        )
        assert res_create.status_code == 201
        assert res_create.data["status"] == "pending"
        assert res_create.data["is_sponsored"] is False

        # Cannot create offer for another merchant's business
        res_hijack = self.client.post(
            "/api/v1/merchant/offers/",
            {
                "business": str(biz_other.id),
                "title": "Oferta não autorizada",
                "description": "Bloqueada",
                "valid_until": (date.today() + timedelta(days=5)).isoformat(),
            },
            format="json",
        )
        assert res_hijack.status_code == 403

        # Cannot create offer for another municipality's business
        res_cross_city = self.client.post(
            "/api/v1/merchant/offers/",
            {
                "business": str(biz_city_b.id),
                "title": "Oferta outra cidade",
                "description": "Bloqueada",
                "valid_until": (date.today() + timedelta(days=5)).isoformat(),
            },
            format="json",
        )
        assert res_cross_city.status_code == 403
        assert Offer.objects.count() == 0

    def test_public_endpoints_only_return_published_items_for_requested_tenant(self):
        Post.objects.create(
            municipality=self.city_a, title="Rascunho Secreto", content="Não publicar", status="draft"
        )
        res_a = self.client.get("/api/v1/public/posts/", HTTP_X_TENANT_SLUG="uniao-dos-palmares")
        assert res_a.status_code == 200
        titles_a = [item["title"] for item in res_a.data["results"]]
        assert titles_a == ["Comunicado Cidade A"]

        res_b = self.client.get("/api/v1/public/posts/", HTTP_X_TENANT_SLUG="maceio-demo")
        assert res_b.status_code == 200
        titles_b = [item["title"] for item in res_b.data["results"]]
        assert titles_b == ["Comunicado Cidade B"]

    def test_non_master_cannot_access_frsx_master_endpoints(self):
        self.client.force_authenticate(user=self.admin_a)
        assert self.client.get("/api/v1/master/municipalities/").status_code == 403
        assert self.client.get("/api/v1/master/dashboard/").status_code == 403
