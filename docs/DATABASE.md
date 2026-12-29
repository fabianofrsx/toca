# TOCA — Modelo de Dados (Database)

> **Status:** Todas as 22 entidades implementadas com migrações Django na **Etapa 3** (`backend/apps/*/models.py`). Compatível com **PostgreSQL 16** (Docker/Produção) e **SQLite** (desenvolvimento/testes locais).

## Convenções de Modelagem

- Chaves primárias **UUID v4** (`TimestampedModel`) para impedir enumeração sequencial de IDs entre tenants.
- Exclusão lógica (`SoftDeleteModel`: `is_deleted`, `deleted_at`) com `ActiveManager` padrão.
- Escopo multi-tenant obrigatório (`TenantScopedModel`: FK `municipality` indexada + `is_demo`).

## Entidades Implementadas

| App | Modelos |
|---|---|
| `tenants` | `CommercialPlan`, `Municipality`, `AppConfiguration` |
| `accounts` | `User` (login por e-mail, sem CPF, `anonymize_and_deactivate()` LGPD) |
| `permissions` | `Permission`, `Role`, `Membership` (com `department` e `allowed_modules`) |
| `content` | `Category`, `Post`, `Banner` |
| `events` | `Event` |
| `businesses` | `Business`, `BusinessImage`, `Offer` |
| `opportunities` | `Opportunity` |
| `tourism` | `TourismPlace` |
| `public_services` | `PublicService` |
| `notifications` | `Notification`, `DeviceToken` (FCM) |
| `advertising` | `Advertisement` |
| `analytics` | `Favorite`, `AnalyticsEvent` |
| `audit` | `AuditLog` |
