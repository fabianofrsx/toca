# TOCA — Segurança e Conformidade LGPD

## Diretrizes Aplicadas desde a Etapa 1

- **Minimização de dados**: o cidadão explora o aplicativo completo sem obrigação de cadastro e sem exigência de CPF ou rastreamento contínuo de localização.
- **Transparência editorial e publicitária**:
  - Conteúdos demonstrativos são marcados explicitamente (`isDemo: true`).
  - Conteúdos patrocinados recebem identificação clara (`Patrocinado`).
  - Comunicados oficiais da prefeitura são isolados visualmente e nunca exibem anúncios comerciais.
- **Sem dados sensíveis para publicidade**: proibido o uso de dados sensíveis para segmentação de anúncios.

## Controles Planejados para Etapas 3–6

- HTTPS obrigatório e cabeçalhos de segurança via Nginx.
- Hash seguro de senhas (Argon2 / PBKDF2) e JWT com rotação de refresh token.
- Isolamento multi-tenant validado por middleware + querysets + testes automatizados dedicados.
- Rate limiting (DRF throttling + Redis).
- Validação rigorosa de MIME, extensão e tamanho em uploads de mídia.
- Trilha de auditoria (`AuditLog`) para todas as ações administrativas.
- Política de retenção, backups automatizados e fluxo completo de exclusão de conta (LGPD).
- Documentação contratual dos papéis de Controlador (Município/FRSX conforme operação) e Operador (FRSX Sistemas).
