# TOCA — Arquitetura de Software

## 1. Visão Geral

O **TOCA** adota uma arquitetura desacoplada preparada para operação **SaaS multi-tenant e white-label**:

1. **Aplicativo do Cidadão (`mobile/`)**: Ionic + React + TypeScript + Capacitor, compilável para Android App Bundle (AAB).
2. **Backend Centralizado (`backend/` — Etapa 3)**: Python + Django + Django REST Framework + PostgreSQL + Redis + Celery + Nginx, com isolamento lógico rigoroso por município (`Municipality`).
3. **Painéis Administrativos (`admin/` — Etapa 4)**: React + TypeScript compartilhando a mesma linguagem visual para FRSX Master, Prefeitura e Comerciante.

## 2. Arquitetura do Aplicativo (Etapa 1)

```text
mobile/src/
├── components/
│   ├── ui/          # Primitivos reutilizáveis do Design System
│   ├── cards/       # Cards especializados por domínio
│   └── modals/      # DetailSheet interativo para visualização rápida
├── data/            # Conteúdo demonstrativo de União dos Palmares (isDemo: true)
├── hooks/           # Estado de favoritos locais (pronto para sincronização)
├── layouts/         # MainTabsLayout (barra inferior fixa com 5 abas)
├── pages/           # Splash, Onboarding, Home, Explorar, Eventos, Favoritos, Perfil, Busca e módulos
├── theme/           # Design tokens CSS + TenantThemeProvider (white-label)
└── types/           # Contratos TypeScript alinhados ao modelo de dados do MVP
```

## 3. Estratégia White-label e Multi-tenant

- Cada município possui `Municipality` e `AppConfiguration` com:
  - Identidade visual (`primaryColor`, `secondaryColor`, `logoText` / `logoUrl`, `splashBgColor`).
  - Módulos habilitados (`enabledModules`) — módulos desabilitados ou sem conteúdo publicado são ocultados automaticamente na Home.
  - Ordem configurável das seções da Home (`homeSections`).
- No backend (Etapa 3), o tenant nunca dependerá apenas de um parâmetro confiável do cliente: será validado no middleware/camada de permissão e coberto por testes automatizados de isolamento.
