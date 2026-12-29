# TOCA — Documentação da API REST

> **Status:** Implementada e validada na **Etapa 3 (Backend Multi-tenant)** com OpenAPI 3.0 (`drf-spectacular`).

## Documentação Interativa (Local / Docker)

- **OpenAPI Schema**: `GET /api/schema/`
- **Swagger UI**: `GET /api/docs/`
- **ReDoc**: `GET /api/redoc/`
- **Health Check**: `GET /health/`

## Autenticação & Isolamento Multi-tenant

- **JWT**: `Authorization: Bearer <access_token>` (acesso 2h, refresh rotativo 14 dias).
- **Endpoints públicos do cidadão**: utilizam o cabeçalho `X-Tenant-Slug` (ex.: `uniao-dos-palmares`) configurado no build white-label e retornam estritamente registros `published` daquele município.
- **Endpoints administrativos e de comerciante**: resolvem o tenant exclusivamente a partir da `Membership` ativa do usuário autenticado. Tentativas de forjar `X-Tenant-Slug`, `municipality` em query params ou payload para outro município retornam `403 Forbidden`, e acesso direto a IDs de outro município retorna `404 Not Found`.

## Mapa de Endpoints (`/api/v1/`)

### Autenticação & LGPD
- `POST /api/v1/auth/register/` — Cadastro simplificado (`name`, `email`, `password`, `phone` opcional — **sem CPF**).
- `POST /api/v1/auth/login/` — Login JWT com perfil e memberships ativas.
- `POST /api/v1/auth/refresh/` — Renovação do token JWT.
- `GET/PATCH/DELETE /api/v1/auth/me/` — Consulta, edição e **exclusão/anonimização LGPD** da conta.
- `POST /api/v1/auth/password-reset/` — Solicitação de recuperação de senha (anti-enumeração + rate limit).

### Aplicativo do Cidadão (`/api/v1/public/` e `/api/v1/citizen/`)
- `GET /api/v1/public/config/` — Identidade white-label e `AppConfiguration` do município.
- `GET /api/v1/public/home/` — Payload agregado respeitando `enabled_modules`.
- `GET /api/v1/public/{businesses,offers,events,opportunities,posts,tourism,services,notifications}/`
- `POST /api/v1/public/device-tokens/` — Registro de token FCM e preferências de push.
- `POST /api/v1/public/analytics/track/` — Registro de métricas (visualizações, cliques WhatsApp/Maps/externos).
- `GET/POST/DELETE /api/v1/citizen/favorites/` — Sincronização de favoritos do cidadão autenticado.

### Painel FRSX Master (`/api/v1/master/` — `IsFRSXMaster`)
- `GET /api/v1/master/dashboard/` — Indicadores globais ou filtrados por `?municipality=<id>`.
- `CRUD /api/v1/master/municipalities/` e `GET/PATCH /api/v1/master/municipalities/{id}/config/`
- `CRUD /api/v1/master/plans/` — Planos comerciais (estrutura pronta sem cobrança automática no MVP).
- `GET /api/v1/master/users/` e `GET /api/v1/master/audit-logs/`

### Painel da Prefeitura (`/api/v1/municipal/` — `IsMunicipalStaff`)
- `GET /api/v1/municipal/dashboard/`
- `CRUD /api/v1/municipal/posts/` + `POST .../publish/` e `POST .../archive/` (**Fluxo D**)
- `CRUD /api/v1/municipal/{events,opportunities,tourism,banners,advertisements,notifications,members}/`
- `CRUD /api/v1/municipal/{businesses,offers}/` + `POST .../approve/` e `POST .../reject/` (**Fluxo E**)
- `GET /api/v1/municipal/audit-logs/`

### Painel do Comerciante (`/api/v1/merchant/` — `IsMerchantUser`)
- `GET /api/v1/merchant/dashboard/` — Visualizações da empresa/ofertas, cliques em WhatsApp/Maps e campanhas ativas.
- `CRUD /api/v1/merchant/businesses/` — Escopo restrito às empresas do próprio comerciante (status inicial `pending`).
- `CRUD /api/v1/merchant/offers/` — Envio de ofertas para moderação (`status="pending"`).
- `CRUD /api/v1/merchant/advertisements/` — Solicitação de campanhas/destaques.
