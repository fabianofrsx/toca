# TOCA — Design System & Direção Visual

Este documento especifica a linguagem visual, tokens e componentes reutilizáveis do **TOCA** (FRSX Sistemas).

## 1. Princípios Visuais

- **Clareza e simplicidade**: hierarquia visual evidente, bastante espaço em branco e tipografia confortável para leitura em smartphones Android de entrada e intermediários.
- **White-label nativo**: a cor de destaque e os módulos ativos são aplicados dinamicamente em runtime via `TenantThemeProvider`, sem reconstruir o código-fonte para novos municípios.
- **Separação institucional vs. publicidade**: comunicados oficiais utilizam paleta cívica dedicada (`--toca-civic-*`) e nunca exibem anúncios comerciais. Itens patrocinados recebem selo explícito `Patrocinado`.
- **Acessibilidade e movimento reduzido**: alvos de toque confortáveis (mínimo 38–48px), contraste AA, atributos ARIA e respeito automático a `@media (prefers-reduced-motion: reduce)`.

## 2. Tokens de Cores (`mobile/src/theme/tokens.css`)

| Token | Valor inicial | Uso |
|---|---|---|
| `--toca-bg` | `#F7F8FA` | Fundo principal das telas |
| `--toca-surface` | `#FFFFFF` | Cards, cabeçalhos e sheets |
| `--toca-text-primary` | `#17212B` | Títulos e texto principal |
| `--toca-text-secondary` | `#697586` | Subtítulos e metadados |
| `--toca-accent` | `#2563EB` | Cor de destaque (configurável por município) |
| `--toca-success` | `#16A36A` | Status aberto, gratuidade, sucesso |
| `--toca-warning` | `#F59E0B` | Atenção e avisos |
| `--toca-error` | `#DC4444` | Erros, favoritos ativos, ações destrutivas |
| `--toca-divider` | `#E8ECF1` | Divisores sutis |

## 3. Tipografia

- Família principal: **Inter** (embarcada via `@fontsource/inter`, pesos `400`, `500`, `600`, `700`).
- Títulos com peso `600–700` e tracking refinado (`-0.02em`).
- Corpo de texto com peso `400–500` e altura de linha confortável (`1.5–1.65`).

## 4. Catálogo de Componentes

### Primitivos (`mobile/src/components/ui/`)
- `Button` (`primary`, `secondary`, `tertiary`, `danger`, estados `loading` e `disabled`)
- `InputField` (rótulo, erro acessível, texto de apoio, ícones)
- `SearchBar` (modo gatilho na Home e modo busca ativa)
- `Chip` / `ChipGroup` (filtros horizontais com scroll suave)
- `Badge` (`default`, `accent`, `success`, `warning`, `error`, `civic`, `sponsored`, `demo`)
- `Avatar` (imagem ou iniciais com indicador opcional)
- `Tabs` (abas segmentadas com contador)
- `MenuList` / `MenuItem` (listas de navegação e configurações)
- `Modal`, `BottomSheet` e `ConfirmDialog`
- `ToastProvider` / `useToast`
- `Loader`, `Skeleton`, `SkeletonCard`, `SkeletonHome`
- `StateView` (`offline`, `error`, `no-results`, `no-events`, `no-offers`, `no-opportunities`, `no-favorites`, `unavailable`)
- `LoadMore` (paginação / carregamento progressivo)
- `SectionHeader` e `PageHeader`

### Cards de Domínio (`mobile/src/components/cards/`)
- `BannerCarousel`
- `EventCard`
- `BusinessCard`
- `OfferCard`
- `OpportunityCard`
- `ContentCard` (Comunicados oficiais)
- `TourismCard`
