import pytest
from rest_framework.test import APIClient
from apps.accounts.models import User
from apps.advertising.models import Advertisement
from apps.businesses.models import Business, Offer
from apps.permissions.models import Membership, Role
from apps.tenants.models import Municipality


@pytest.mark.django_db
class TestPanelRules:
    def setup_method(self):
        self.client = APIClient()
        self.city = Municipality.objects.create(name="União", slug="uniao", state="AL")
        roles = {c: Role.objects.create(code=c, name=c) for c in (Role.MUNICIPAL_ADMIN, Role.EDITOR, Role.ADVERTISER)}

        def user(email, role):
            u = User.objects.create_user(email=email, password="Password123!", name=email)
            Membership.objects.create(user=u, municipality=self.city, role=roles[role])
            return u

        self.admin = user("admin@x.local", Role.MUNICIPAL_ADMIN)
        self.editor = user("editor@x.local", Role.EDITOR)
        self.merchant = user("loja@x.local", Role.ADVERTISER)
        self.business = Business.objects.create(
            municipality=self.city, owner=self.merchant, name="Loja", address="Rua 1", status="pending"
        )

    def test_merchant_cannot_self_approve_or_sponsor(self):
        self.client.force_authenticate(self.merchant)
        res = self.client.patch(
            f"/api/v1/merchant/businesses/{self.business.id}/",
            {"status": "published", "is_sponsored": True, "name": "Loja Nova"},
            format="json",
        )
        assert res.status_code == 200
        self.business.refresh_from_db()
        assert (self.business.name, self.business.status, self.business.is_sponsored) == ("Loja Nova", "pending", False)

        res = self.client.post(
            "/api/v1/merchant/offers/",
            {"business": str(self.business.id), "title": "O", "description": "d", "valid_until": "2030-01-01"},
            format="json",
        )
        offer = Offer.objects.get(id=res.data["id"])
        self.client.patch(f"/api/v1/merchant/offers/{offer.id}/", {"status": "published"}, format="json")
        offer.refresh_from_db()
        assert offer.status == "pending"

        res = self.client.post(
            "/api/v1/merchant/advertisements/",
            {"title": "Destaque", "placement": "banner", "start_date": "2030-01-01", "end_date": "2030-02-01"},
            format="json",
        )
        assert res.status_code == 201, res.data
        self.client.patch(f"/api/v1/merchant/advertisements/{res.data['id']}/", {"status": "active"}, format="json")
        assert Advertisement.objects.get(id=res.data["id"]).status == "pending"

    def test_only_municipal_admin_manages_team_and_password_is_required(self):
        payload = {"email": "novo@x.local", "name": "Novo", "role_code": Role.EDITOR}
        self.client.force_authenticate(self.editor)
        assert self.client.post("/api/v1/municipal/members/", {**payload, "password": "Senha#Forte1"}).status_code == 403
        self.client.force_authenticate(self.admin)
        assert self.client.post("/api/v1/municipal/members/", payload).status_code == 400
        assert self.client.post("/api/v1/municipal/members/", {**payload, "password": "Senha#Forte1"}).status_code == 201

    def test_optional_links_on_opportunity(self):
        self.client.force_authenticate(self.admin)
        res = self.client.post(
            "/api/v1/municipal/opportunities/",
            {"title": "Vaga", "organization": "X", "description": "d", "application_url": "", "status": "published"},
            format="json",
        )
        assert res.status_code == 201, res.data
