import os
from django.core.exceptions import ValidationError
from PIL import Image

ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB


def validate_image_upload(file_obj) -> None:
    if not file_obj:
        return
    ext = os.path.splitext(getattr(file_obj, "name", ""))[1].lower()
    if ext not in ALLOWED_IMAGE_EXTENSIONS:
        raise ValidationError(
            f"Formato de arquivo não permitido ({ext}). Use JPG, PNG ou WEBP."
        )
    if file_obj.size > MAX_UPLOAD_SIZE_BYTES:
        raise ValidationError("O tamanho máximo permitido para imagens é 5 MB.")
    try:
        file_obj.seek(0)
        img = Image.open(file_obj)
        img.verify()
        file_obj.seek(0)
    except Exception as exc:
        raise ValidationError("Arquivo de imagem inválido ou corrompido.") from exc
