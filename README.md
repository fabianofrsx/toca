# TOCA — Plataforma Municipal de Serviços, Informações e Oportunidades

Desenvolvido por **FRSX Sistemas** · Cidade-piloto demonstrativa: **União dos Palmares — AL** · Modelo **SaaS Multi-tenant / White-label** · Versão **MVP 1.0**.

O TOCA é um superapp municipal pensado para conectar o cidadão à cidade em uma experiência moderna, simples e confiável: eventos, comércio local, ofertas, vagas de emprego, cursos, comunicados oficiais da prefeitura e pontos turísticos em um só lugar.

## Status das Etapas do MVP

- [x] **Etapa 1 — Fundação visual** (Design System, Identidade White-label, Navegação 5 abas, Splash, Onboarding, Home flagship, telas navegáveis iniciais e testes automatizados)
- [x] **Etapa 2 — Aplicativo do Cidadão completo** (Todas as 26 telas obrigatórias, fluxos A/B/C, detalhes dedicados por rota, cadastro sem CPF, login, recuperação de senha, configurações, preferências de notificação, privacidade/termos, banner offline e code-splitting)
- [x] **Etapa 3 — Backend multi-tenant** (Django 5 + DRF + PostgreSQL/SQLite + Redis + Celery + Nginx + Docker Compose, 22 modelos, API OpenAPI, seed União dos Palmares e testes de isolamento multi-tenant)
- [x] **Etapa 4 — Painéis administrativos** (FRSX Master, Prefeitura e Comerciante em React + TypeScript com Design System unificado, prévia mobile ao vivo, moderação e integração REST)
- [x] **Etapa 5 — Integração completa** (Aplicativo do Cidadão integrado à API REST + tracking de analytics + FCM device tokens + stack de produção `docker-compose.prod.yml` e Nginx para `https://toca.frsx.com.br`)
- [x] **Etapa 6 — Qualidade e segurança** (Auditoria E2E ao vivo em HTTPS, validação de isolamento multi-tenant, headers de segurança, QA mobile ao vivo e backup diário automatizado do PostgreSQL)
- [x] **Etapa 7 — Demonstração e publicação Google Play (AAB)** (Identidade oficial TOCA + União dos Palmares, projeto nativo Capacitor Android, ícones adaptativos, splash nativa, geração do `.aab` e kit Google Play Store)

## Estrutura do Projeto

```text
toca/
├── mobile/          # Aplicativo Android do cidadão (Ionic + React + TypeScript + Capacitor)
├── backend/         # Backend centralizado multi-tenant (Etapa 3)
├── admin/           # Painéis FRSX Master, Prefeitura e Comerciante (Etapa 4)
├── docs/            # Documentação técnica e de produto
├── CHANGELOG.md
└── README.md
```

## Como executar o aplicativo do cidadão (Etapa 1)

```powershell
cd mobile
npm install
npm run dev
```

### Testes e Build

```powershell
cd mobile
npm test
npm run build
```

## Como executar o backend multi-tenant (Etapa 3)

```powershell
cd backend
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py seed_demo
.\.venv\Scripts\python.exe manage.py runserver 8000
```

- Swagger UI: `http://localhost:8000/api/docs/`
- Testes automatizados: `.\.venv\Scripts\python.exe -m pytest`
- Contas demonstrativas (`seed_demo` — senhas abaixo valem só com `DJANGO_DEBUG=True`; em produção defina `SEED_MASTER_PASSWORD`, `SEED_PREFEITURA_PASSWORD` e `SEED_COMERCIANTE_PASSWORD`):
  - **FRSX Master**: `master@frsx.com.br` / `Frsx@2026`
  - **Prefeitura (União dos Palmares)**: `prefeitura@uniao.demo.local` / `Uniao@2026`
  - **Comerciante (União dos Palmares)**: `comerciante@uniao.demo.local` / `Comercio@2026`

## Como executar os painéis administrativos (Etapa 4)

```powershell
cd admin
npm install
npm run dev
```

- Acesse `http://localhost:5174` (suporta login na API REST em `http://localhost:8000` ou modo **Prévia Demonstrativa Local** para FRSX Master, Prefeitura e Comerciante).
- Testes e build: `npm test` e `npm run build`.

## Ambiente Publicado (`toca.frsx.com.br`)

- **Aplicativo do Cidadão (Web/PWA)**: `https://toca.frsx.com.br/`
- **Painéis Administrativos (FRSX Master, Prefeitura e Comerciante)**: `https://toca.frsx.com.br/admin/`
- **Documentação OpenAPI / Swagger**: `https://toca.frsx.com.br/api/docs/`
- **Health Check**: `https://toca.frsx.com.br/health/`

## Documentação

- [Arquitetura do Sistema](docs/ARCHITECTURE.md)
- [Design System & White-label](docs/DESIGN_SYSTEM.md)
- [Guia Google Play Store & Android AAB](docs/PLAY_STORE.md)
- [Histórico de Alterações](CHANGELOG.md)
