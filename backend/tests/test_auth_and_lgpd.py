import io
import pytest
from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from PIL import Image
from rest_framework.test import APIClient
from apps.common.validators import validate_image_upload
from apps.tenants.models import AppConfiguration, Municipality


@pytest.mark.django_db
class TestAuthAndLGPD:
    def setup_method(self):
        self.client = APIClient()
        self.tenant = Municipality.objects.create(
            name="União dos Palmares", slug="uniao-dos-palmares", state="AL"
        )
        AppConfiguration.objects.create(municipality=self.tenant, app_name="TOCA União")

    def test_citizen_register_without_cpf_sync_favorites_and_lgpd_delete(self):
        # Register without CPF (name, email, password only)
        res = self.client.post(
            "/api/v1/auth/register/",
            {
                "name": "João Cidadão",
                "email": "joao@palmares.local",
                "password": "MinhaSenha123",
            },
            format="json",
            HTTP_X_TENANT_SLUG="uniao-dos-palmares",
        )
        assert res.status_code == 201
        assert "access" in res.data
        assert res.data["user"]["email"] == "joao@palmares.local"

        token = res.data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

        # Sync favorite
        fav_res = self.client.post(
            "/api/v1/citizen/favorites/",
            {"entity_type": "event", "entity_id": "evt-1"},
            format="json",
            HTTP_X_TENANT_SLUG="uniao-dos-palmares",
        )
        assert fav_res.status_code == 201
        list_fav = self.client.get("/api/v1/citizen/favorites/", HTTP_X_TENANT_SLUG="uniao-dos-palmares")
        assert list_fav.data["count"] == 1

        # LGPD account deletion
        del_res = self.client.delete("/api/v1/auth/me/", HTTP_X_TENANT_SLUG="uniao-dos-palmares")
        assert del_res.status_code == 200

        # Login must fail after deletion
        self.client.credentials()
        login_res = self.client.post(
            "/api/v1/auth/login/",
            {"email": "joao@palmares.local", "password": "MinhaSenha123"},
            format="json",
        )
        assert login_res.status_code == 400

    def test_image_upload_validator_blocks_invalid_files_and_accepts_valid_png(self):
        bad_file = SimpleUploadedFile("malware.exe", b"not-an-image", content_type="application/octet-stream")
        with pytest.raises(ValidationError):
            validate_image_upload(bad_file)

        fake_jpg = SimpleUploadedFile("fake.jpg", b"corrupt-bytes", content_type="image/jpeg")
        with pytest.raises(ValidationError):
            validate_image_upload(fake_jpg)

        buf = io.BytesIO()
        Image.new("RGB", (20, 20), color=(37, 99, 235)).save(buf, format="PNG")
        valid_png = SimpleUploadedFile("ok.png", buf.getvalue(), content_type="image/png")
        validate_image_upload(valid_png)  # Should not raise
