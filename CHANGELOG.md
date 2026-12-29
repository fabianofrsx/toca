# Changelog — TOCA MVP

Todas as mudanças relevantes do projeto serão registradas neste arquivo.

## Correções pós-análise (29/12/2026)

- Painel: prévia demonstrativa e e-mails preenchidos só em desenvolvimento ou com `VITE_ENABLE_DEMO=true`.
- App: não exibe mais dados demonstrativos antes da resposta da API; Categorias e Notificações usam a API.
- Backend: `/api/schema/` e `/api/docs/` desligados em produção; `seed_demo` sem senhas padrão em produção.
- Imagens demo menores, ícones PNG, tags Open Graph, HSTS e ajustes de texto.

## [1.0.0-mvp] - Etapas 6 e 7: Qualidade, Identidade Oficial, Backup e Android AAB (Google Play)
### Adicionado
- Identidade oficial **TOCA — União dos Palmares (Tocando pra frente)** com paleta `#F4511E` / `#420E00`, emblema vetorial TOCA, brasão oficial e logomarca horizontal da Prefeitura aplicados no App, Splash, Onboarding, PWA e Painéis Administrativos.
- Auditoria E2E ao vivo em `https://toca.frsx.com.br` (redirecionamento HTTPS, headers de segurança, login dos 3 perfis e bloqueio `403` de isolamento multi-tenant) e backup diário automatizado do PostgreSQL na VPS (`/opt/toca/scripts/backup_db.sh`).
- Projeto nativo Android gerado com Capacitor (`mobile/android/`, `br.com.frsx.toca.uniaodospalmares`), ícones adaptativos (`mipmap-*`), splash screen nativa e permissão mínima LGPD (`INTERNET` apenas).
- Configuração Gradle para geração de **Android App Bundle (`.aab`)** assinado via `keystore.properties`, workflow CI `.github/workflows/android-aab.yml`, gráficos da loja (`512×512` e `1024×500`) e documentação completa em `docs/PLAY_STORE.md`.

## [0.5.0] - Etapa 5: Integração Completa e Deploy em Produção (`toca.frsx.com.br`)
### Adicionado
- Integração real do Aplicativo do Cidadão (`mobile/`) com a API REST Django (`CatalogProvider`, `TenantThemeContext`, `mobileApiRequest`, tracking de analytics para WhatsApp/Maps/links externos e registro de tokens FCM).
- Configuração de produção para os Painéis Administrativos (`admin/`) sob `/admin/` com chamadas same-origin `/api/v1/...`.
- Stack Docker de produção (`docker-compose.prod.yml`: PostgreSQL 16, Redis 7, Django/Gunicorn em `127.0.0.1:8115` e Celery worker) e vhost Nginx com HTTPS Let's Encrypt para `https://toca.frsx.com.br`.

## [0.4.0] - Etapa 4: Painéis Administrativos (FRSX Master, Prefeitura e Comerciante)
### Adicionado
- Aplicação web responsiva `admin/` (React + TypeScript + Vite) compartilhando os tokens visuais e tipografia Inter do TOCA.
- **Painel FRSX Master (14 telas)**: Login, Dashboard com gráficos, Municípios (lista, criação, edição e suspensão), Identidade visual white-label com prévia de smartphone ao vivo, controle de Módulos, Planos comerciais, Usuários, Conteúdos, Publicidade, Relatórios, Auditoria e Configurações.
- **Painel Prefeitura (12 telas)**: Dashboard isolado, Comunicados e Novo Comunicado (**Fluxo D** com prévia institucional ao vivo), Eventos e Criar Evento, Oportunidades, Turismo, Banners, Moderação de empresas/ofertas (**Fluxo E**) com histórico de alterações, Usuários & Secretarias e Relatórios.
- **Painel Comerciante (9 telas)**: Dashboard de conversões, Dados da empresa, validação de Imagens (JPG/PNG/WEBP até 5 MB), Ofertas e Nova Oferta (**Fluxo E**), Campanhas/destaques, Relatórios e Perfil.
- Cliente REST (`services/api.ts`) com autenticação JWT e `X-Tenant-Slug`, além de modo explícito **Prévia Demonstrativa Local**.
- Testes automatizados Vitest + Testing Library cobrindo os 3 portais e fluxos D/E.

## [0.3.0] - Etapa 3: Backend Multi-tenant (Django + DRF + Celery + Docker)
### Adicionado
- Backend modular em `backend/` com Django 5.1, DRF, SimpleJWT, `drf-spectacular` (OpenAPI/Swagger/ReDoc), `django-filter`, `django-cors-headers`, Celery/Redis, Pillow e Docker Compose + Nginx.
- 22 entidades de domínio com UUID, soft delete, flag `is_demo` e vínculo multi-tenant obrigatório (`Municipality`, `AppConfiguration`, `CommercialPlan`, `User`, `Role`, `Permission`, `Membership`, `Category`, `Post`, `Banner`, `Event`, `Business`, `BusinessImage`, `Offer`, `Opportunity`, `TourismPlace`, `PublicService`, `Notification`, `DeviceToken`, `Advertisement`, `Favorite`, `AnalyticsEvent`, `AuditLog`).
- Camada de isolamento multi-tenant (`TenantResolutionMiddleware` + `apps/permissions/guards.py`) bloqueando leitura/alteração cruzada entre municípios e restringindo editores por secretaria/módulo.
- APIs REST completas para Cidadão (`/api/v1/public/`, `/api/v1/citizen/`), Autenticação/LGPD (`/api/v1/auth/`), FRSX Master (`/api/v1/master/`), Prefeitura (`/api/v1/municipal/`) e Comerciante (`/api/v1/merchant/`).
- Comando `seed_demo` idempotente para União dos Palmares — AL (`is_demo=True`).
- Suíte `pytest-django` cobrindo isolamento multi-tenant, RBAC por secretaria, Fluxo D, Fluxo E, cadastro sem CPF, exclusão LGPD e validação de uploads de imagem.

## [0.2.0] - Etapa 2: Aplicativo do Cidadão Completo (26 telas)
### Adicionado
- Todas as 26 telas obrigatórias do aplicativo do cidadão implementadas e roteadas com code-splitting (`React.lazy` + `manualChunks`).
- Páginas dedicadas de detalhe: `BusinessDetailPage` (`/estabelecimentos/:id`), `EventDetailPage` (`/eventos/:id`), `OpportunityDetailPage` (`/oportunidades/:id`), `OfficialPostDetailPage` (`/prefeitura/:id`) e `TourismDetailPage` (`/turismo/:id`), todas com tratamento de item indisponível (`StateView`).
- Telas de descoberta e busca aprofundada: `CategoriesPage` (`/categorias`), `BusinessListPage` (`/estabelecimentos`), `SearchResultsPage` (`/busca/resultados`) e histórico de buscas recentes em `SearchPage`.
- Fluxos de conta e LGPD: `AuthProvider` (modo demonstração local claramente identificado até integração na Etapa 5), `RegisterPage` (`/cadastro` sem CPF), `LoginPage` (`/login`), `ForgotPasswordPage` (`/recuperar-senha`), `SettingsPage` (`/configuracoes` com edição de perfil, preferências de notificação por categoria e exclusão de conta), `PrivacyPolicyPage` (`/privacidade`) e `TermsOfUsePage` (`/termos`).
- Monitoramento de conectividade (`useOnlineStatus` + `OfflineBanner`) e utilitários de ação (`actions.ts` para Maps, WhatsApp, telefone, links externos e compartilhamento).
- Suíte de testes automatizados da Etapa 2 (`stage2.test.tsx`) validando Fluxos A, B, C, autenticação sem CPF, LGPD e rotas dedicadas.

## [0.1.0] - Etapa 1: Fundação Visual
### Adicionado
- Estrutura inicial do repositório `toca/` e projeto mobile Ionic + React + TypeScript + Capacitor em `mobile/`.
- Design System completo com design tokens (`tokens.css`), suporte white-label dinâmico (`TenantThemeContext`) e acessibilidade (`prefers-reduced-motion`).
- Biblioteca de componentes reutilizáveis (`Button`, `InputField`, `SearchBar`, `Chip`, `Badge`, `Avatar`, `Tabs`, `Menu`, `Modal`, `BottomSheet`, `ConfirmDialog`, `Toast`, `Loader`, `Skeleton`, `StateView`, `LoadMore`, `SectionHeader`, `PageHeader`).
- Cards especializados de domínio (`BannerCarousel`, `EventCard`, `BusinessCard`, `OfferCard`, `OpportunityCard`, `ContentCard`, `TourismCard`) e `DetailSheet` interativo.
- Navegação principal com barra inferior fixa de 5 abas (`Início`, `Explorar`, `Eventos`, `Favoritos`, `Perfil`).
- Telas de `Splash`, `Onboarding` (3 telas com acesso livre sem cadastro), `Home` flagship, `Busca` cross-módulo, `Explorar`, `Eventos`, `Favoritos` (com persistência local), `Perfil`, `Oportunidades`, `Prefeitura`, `Turismo` e `Notificações`.
- Conjunto de conteúdo demonstrativo de **União dos Palmares — AL** com fotografia editorial sem marca d'água e sinalização explícita `isDemo: true`.
- Suíte de testes automatizados com Vitest + React Testing Library.
- Documentação inicial: `README.md`, `docs/DESIGN_SYSTEM.md`, `docs/ARCHITECTURE.md` e `CHANGELOG.md`.
