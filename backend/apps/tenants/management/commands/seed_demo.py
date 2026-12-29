import os
from datetime import date, timedelta
from django.conf import settings
from django.core.management.base import BaseCommand
from django.utils import timezone
from apps.accounts.models import User
from apps.advertising.models import Advertisement
from apps.analytics.models import AnalyticsEvent
from apps.businesses.models import Business, Offer
from apps.content.models import Banner, Post
from apps.events.models import Event
from apps.notifications.models import Notification
from apps.opportunities.models import Opportunity
from apps.permissions.models import Membership, Role
from apps.public_services.models import PublicService
from apps.tenants.models import AppConfiguration, CommercialPlan, Municipality
from apps.tourism.models import TourismPlace


def seed_password(env_name, dev_default):
    """Senha da conta demo. Em produção sem variável definida, a conta fica sem senha utilizável."""
    return os.environ.get(env_name) or (dev_default if settings.SEED_DEFAULT_PASSWORDS else None)


class Command(BaseCommand):
    help = "Popula dados demonstrativos (is_demo=True) para União dos Palmares — AL."

    def handle(self, *args, **options):
        # 1. Roles
        roles_map = {}
        for code, label in Role.CODE_CHOICES:
            role, _ = Role.objects.get_or_create(code=code, defaults={"name": label})
            roles_map[code] = role

        # 2. Commercial Plans
        pro_plan, _ = CommercialPlan.objects.get_or_create(
            name="Cidades Conectadas Pro",
            defaults={
                "price": 2490.00,
                "admin_user_limit": 25,
                "available_modules": [
                    "explore",
                    "events",
                    "offers",
                    "opportunities",
                    "official_posts",
                    "tourism",
                    "notifications",
                    "advertising",
                ],
                "features": [
                    "App white-label Android",
                    "Painel Prefeitura multi-secretarias",
                    "Painel do Comerciante",
                    "Push notifications FCM",
                ],
                "status": "active",
                "billing_period": "monthly",
            },
        )
        CommercialPlan.objects.get_or_create(
            name="Essencial Municipal",
            defaults={
                "price": 1290.00,
                "admin_user_limit": 8,
                "available_modules": ["explore", "events", "official_posts", "tourism"],
                "features": ["App white-label Android", "Painel Prefeitura"],
                "status": "active",
                "billing_period": "monthly",
            },
        )

        # 3. Pilot Municipality: União dos Palmares — AL (is_demo=True)
        uniao, _ = Municipality.objects.get_or_create(
            slug="uniao-dos-palmares",
            defaults={
                "name": "União dos Palmares",
                "state": "AL",
                "logo_text": "TOCA",
                "primary_color": "#F4511E",
                "secondary_color": "#420E00",
                "active": True,
                "plan": pro_plan,
                "is_demo": True,
            },
        )
        AppConfiguration.objects.get_or_create(
            municipality=uniao,
            defaults={
                "app_name": "TOCA",
                "tagline": "Tocando pra frente · Sua cidade em um só lugar",
                "splash_bg_color": "#420E00",
                "allow_ads": True,
            },
        )

        # 4. Demo Accounts (dev/presentation only)
        master_user, created = User.objects.get_or_create(
            email="master@frsx.com.br",
            defaults={
                "name": "Equipe FRSX Master",
                "is_frsx_master": True,
                "is_staff": True,
                "is_superuser": True,
            },
        )
        if created:
            master_user.set_password(seed_password("SEED_MASTER_PASSWORD", "Frsx@2026"))
            master_user.save()

        pref_user, created = User.objects.get_or_create(
            email="prefeitura@uniao.demo.local",
            defaults={"name": "Coordenação Municipal (Demo)"},
        )
        if created:
            pref_user.set_password(seed_password("SEED_PREFEITURA_PASSWORD", "Uniao@2026"))
            pref_user.save()
        Membership.objects.get_or_create(
            user=pref_user,
            municipality=uniao,
            role=roles_map[Role.MUNICIPAL_ADMIN],
            defaults={"department": "Comunicação Institucional"},
        )

        merchant_user, created = User.objects.get_or_create(
            email="comerciante@uniao.demo.local",
            defaults={"name": "Café Serra Dourada (Demo)"},
        )
        if created:
            merchant_user.set_password(seed_password("SEED_COMERCIANTE_PASSWORD", "Comercio@2026"))
            merchant_user.save()
        Membership.objects.get_or_create(
            user=merchant_user,
            municipality=uniao,
            role=roles_map[Role.ADVERTISER],
        )

        # 5. Banners
        Banner.objects.get_or_create(
            municipality=uniao,
            title="Festival Cultural na Praça Basiliano Sarmento",
            defaults={
                "subtitle": "Música, artesanato e gastronomia palmarina neste fim de semana",
                "cta_label": "Ver programação",
                "image_url": "/demo/cultural-festival.jpg",
                "destination_type": "event",
                "destination_path": "/tabs/eventos",
                "is_sponsored": False,
                "order": 1,
                "active": True,
                "is_demo": True,
            },
        )
        Banner.objects.get_or_create(
            municipality=uniao,
            title="Conheça a Serra da Barriga",
            defaults={
                "subtitle": "Patrimônio histórico e natureza exuberante em União dos Palmares",
                "cta_label": "Explorar turismo",
                "image_url": "/demo/serra-da-barriga.jpg",
                "destination_type": "internal",
                "destination_path": "/turismo",
                "is_sponsored": False,
                "order": 2,
                "active": True,
                "is_demo": True,
            },
        )

        # 6. Businesses & Offers
        cafe, _ = Business.objects.get_or_create(
            municipality=uniao,
            name="Café & Padaria Serra Dourada",
            defaults={
                "owner": merchant_user,
                "category": "Alimentação",
                "description": "Padaria artesanal, cafeteria regional e bolos típicos preparados diariamente. (Demo)",
                "cover_image_url": "/demo/artisan-cafe.jpg",
                "address": "Rua Correia de Oliveira, 210",
                "neighborhood": "Centro",
                "phone": "(82) 3281-0000",
                "whatsapp": "5582999990001",
                "instagram": "@cafeserradourada.demo",
                "opening_hours": "06h às 20h",
                "latitude": -9.1631,
                "longitude": -36.0329,
                "is_sponsored": True,
                "status": "published",
                "is_demo": True,
            },
        )
        Business.objects.get_or_create(
            municipality=uniao,
            name="Mercadinho Bom Fruto",
            defaults={
                "category": "Mercados",
                "description": "Hortifruti fresco da agricultura familiar da Zona da Mata. (Demo)",
                "cover_image_url": "/demo/local-market.jpg",
                "address": "Av. João Lyra Filho, 845",
                "neighborhood": "Roberto Correia de Araújo",
                "phone": "(82) 3281-0002",
                "whatsapp": "5582999990002",
                "opening_hours": "07h às 21h",
                "latitude": -9.1588,
                "longitude": -36.0289,
                "is_sponsored": False,
                "status": "published",
                "is_demo": True,
            },
        )
        Offer.objects.get_or_create(
            municipality=uniao,
            business=cafe,
            title="Combo Café da Manhã Palmarino",
            defaults={
                "description": "Cappuccino artesanal + 2 pães de queijo ou fatia de bolo de coco caseiro.",
                "highlight_badge": "20% OFF",
                "image_url": "/demo/artisan-cafe.jpg",
                "valid_until": date.today() + timedelta(days=15),
                "is_sponsored": True,
                "status": "published",
                "is_demo": True,
            },
        )

        # 7. Events, Opportunities, Official Posts, Tourism & Public Services
        now = timezone.now()
        Event.objects.get_or_create(
            municipality=uniao,
            title="Noite Cultural dos Palmares",
            defaults={
                "description": "Apresentações de grupos musicais regionais e feira de artesanato. (Demo)",
                "cover_image_url": "/demo/cultural-festival.jpg",
                "category": "Cultura",
                "start_date": now + timedelta(hours=4),
                "location": "Praça Basiliano Sarmento",
                "address": "Centro, União dos Palmares - AL",
                "organizer": "Coletivo Cultural Palmarino (Demo)",
                "latitude": -9.1628,
                "longitude": -36.0322,
                "is_free": True,
                "status": "published",
                "is_demo": True,
            },
        )
        Opportunity.objects.get_or_create(
            municipality=uniao,
            title="Curso Gratuito de Informática e Atendimento Digital",
            defaults={
                "organization": "Programa Qualifica Município (Demo)",
                "category": "Cursos gratuitos",
                "description": "Capacitação prática presencial de 40 horas para jovens e adultos. (Demo)",
                "requirements": ["Residir em União dos Palmares", "Idade mínima de 16 anos"],
                "benefits": ["Certificado gratuito", "Material didático incluso"],
                "deadline": date.today() + timedelta(days=12),
                "location": "Centro — União dos Palmares",
                "application_url": "https://exemplo.frsx.com.br/curso-digital-demo",
                "status": "published",
                "is_demo": True,
            },
        )
        Post.objects.get_or_create(
            municipality=uniao,
            title="Horário especial de atendimento nos postos de saúde nesta semana",
            defaults={
                "summary": "Confira os pontos de atendimento ampliado nos bairros. (Conteúdo demonstrativo)",
                "content": "Comunicado demonstrativo do MVP TOCA. Na operação real, somente servidores autorizados publicam avisos oficiais.",
                "category": "Saúde",
                "department": "Secretaria de Saúde · Exemplo",
                "cover_image_url": "/demo/city-civic-square.jpg",
                "status": "published",
                "published_at": now,
                "created_by": pref_user,
                "is_demo": True,
            },
        )
        TourismPlace.objects.get_or_create(
            municipality=uniao,
            name="Parque Memorial Quilombo dos Palmares",
            defaults={
                "category": "Pontos históricos",
                "short_description": "Serra da Barriga · Patrimônio Histórico",
                "description": "Localizado no alto da Serra da Barriga, o parque homenageia a história do Quilombo dos Palmares. (Demo)",
                "cover_image_url": "/demo/serra-da-barriga.jpg",
                "address": "Serra da Barriga, União dos Palmares - AL",
                "opening_hours": "Terça a Domingo · 08h às 17h",
                "access_info": "Acesso pavimentado pela estrada da Serra da Barriga, a cerca de 7 km do centro.",
                "latitude": -9.1931,
                "longitude": -36.0531,
                "status": "published",
                "is_demo": True,
            },
        )
        PublicService.objects.get_or_create(
            municipality=uniao,
            name="Atendimento ao Cidadão — Central Municipal (Demo)",
            defaults={
                "description": "Orientações gerais sobre serviços municipais e documentação. (Demo)",
                "department": "Administração",
                "address": "Praça Basiliano Sarmento, Centro",
                "opening_hours": "Segunda a Sexta · 08h às 14h",
                "status": "published",
                "is_demo": True,
            },
        )
        Notification.objects.get_or_create(
            municipality=uniao,
            title="Noite Cultural começa hoje às 18h30",
            defaults={
                "body": "Confira as atrações na Praça Basiliano Sarmento. (Exemplo demonstrativo)",
                "category": "event",
                "destination_path": "/tabs/eventos",
                "sent_at": now,
                "status": "sent",
                "is_demo": True,
            },
        )
        Advertisement.objects.get_or_create(
            municipality=uniao,
            title="Destaque Café & Padaria Serra Dourada (Demo)",
            defaults={
                "advertiser": merchant_user,
                "image_url": "/demo/artisan-cafe.jpg",
                "destination_url": "/tabs/explorar",
                "placement": "sponsored_business",
                "start_date": now - timedelta(days=1),
                "end_date": now + timedelta(days=30),
                "status": "active",
                "is_demo": True,
            },
        )
        if not AnalyticsEvent.objects.filter(municipality=uniao).exists():
            AnalyticsEvent.objects.bulk_create(
                [
                    AnalyticsEvent(municipality=uniao, event_type="view_business", entity_type="business", entity_id=str(cafe.id)),
                    AnalyticsEvent(municipality=uniao, event_type="click_whatsapp", entity_type="business", entity_id=str(cafe.id)),
                    AnalyticsEvent(municipality=uniao, event_type="click_maps", entity_type="business", entity_id=str(cafe.id)),
                ]
            )

        self.stdout.write(self.style.SUCCESS("Seed demonstrativo de União dos Palmares concluído com sucesso."))
