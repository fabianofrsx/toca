# TOCA — Guia de Build e Deploy (`toca.frsx.com.br`)

> **Aviso:** Nenhum deploy ou alteração em produção deve ser executado sem autorização expressa.

## 1. Desenvolvimento Local

- **Aplicativo do Cidadão (`mobile/`)**: `npm install && npm run dev` (`http://localhost:5173`)
- **Painéis Administrativos (`admin/`)**: `npm install && npm run dev` (`http://localhost:5174`)
- **Backend Django (`backend/`)**: `.\.venv\Scripts\python.exe manage.py runserver 8000` (`http://localhost:8000/api/docs/`)

## 2. Arquitetura de Produção / VPS (`toca.frsx.com.br`)

Sugestão de subdomínios ou rotas sob TLS/HTTPS (Let's Encrypt / Certbot ou Cloudflare Proxy):

| Endereço | Serviço |
|---|---|
| `https://toca.frsx.com.br` | Web App do Cidadão (PWA / prévia pública) |
| `https://toca.frsx.com.br/admin/` ou `https://admin.toca.frsx.com.br` | Painéis FRSX Master, Prefeitura e Comerciante |
| `https://toca.frsx.com.br/api/` ou `https://api.toca.frsx.com.br` | Backend Django + DRF + PostgreSQL + Redis + Celery |

### Checklist pré-deploy (Etapas 5–7)
1. Concluir Etapa 5 (integração completa Mobile + Admin ↔ API REST + uploads + FCM).
2. Concluir Etapa 6 (hardening de segurança, testes funcionais e otimização).
3. Apontar registro DNS `A` de `toca.frsx.com.br` para o IP público da VPS.
4. Configurar `.env` de produção (`DJANGO_DEBUG=False`, `DJANGO_SECRET_KEY` forte, credenciais PostgreSQL/Redis, `ALLOWED_HOSTS=toca.frsx.com.br`, `CORS_ALLOWED_ORIGINS=https://toca.frsx.com.br`).
5. Subir stack via `docker compose up -d --build`, aplicar `migrate` e configurar backup diário do PostgreSQL.
6. Gerar Android App Bundle (`.aab`) assinado via Capacitor + Gradle para a Google Play Store.
