from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from apps.accounts.serializers import (
    CitizenRegisterSerializer,
    LoginSerializer,
    UserProfileSerializer,
)
from apps.audit.models import record_audit


def build_token_response(user) -> dict:
    refresh = RefreshToken.for_user(user)
    return {
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "user": UserProfileSerializer(user).data,
    }


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "auth"

    def post(self, request):
        serializer = CitizenRegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        record_audit(
            action="citizen.register",
            target_model="User",
            target_id=str(user.id),
            municipality=getattr(request, "tenant", None),
            actor=user,
            request=request,
        )
        return Response(build_token_response(user), status=status.HTTP_201_CREATED)


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "auth"

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
        return Response(build_token_response(user), status=status.HTTP_200_OK)


class MeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(UserProfileSerializer(request.user).data)

    def patch(self, request):
        serializer = UserProfileSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def delete(self, request):
        """LGPD right to account deletion (anonymizes PII & deactivates account)."""
        user = request.user
        record_audit(
            action="citizen.delete_account_lgpd",
            target_model="User",
            target_id=str(user.id),
            municipality=getattr(request, "tenant", None),
            actor=user,
            request=request,
        )
        user.anonymize_and_deactivate()
        return Response(
            {"detail": "Conta excluída e dados anonimizados conforme a LGPD."},
            status=status.HTTP_200_OK,
        )


class PasswordResetRequestView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "auth"

    def post(self, request):
        email = (request.data.get("email") or "").strip().lower()
        if not email or "@" not in email:
            return Response(
                {"detail": "Informe um e-mail válido."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        # Never disclose whether an email exists in the system (anti-enumeration)
        return Response(
            {
                "detail": "Se o e-mail estiver cadastrado, enviaremos instruções de redefinição."
            },
            status=status.HTTP_200_OK,
        )
