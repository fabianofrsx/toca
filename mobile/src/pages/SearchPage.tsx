import React, { useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { ArrowRight, Clock, Trash2 } from 'lucide-react';
import { Button, Chip, ChipGroup, SearchBar, StateView, useToast } from '../components/ui';
import { PageHeader } from '../components/ui/PageHeader';
import {
  BusinessCard,
  ContentCard,
  EventCard,
  OpportunityCard,
  TourismCard,
} from '../components/cards';
import { useCatalog } from '../hooks/useCatalog';
import { useFavorites } from '../hooks/useFavorites';

const RECENT_KEY = 'toca:recent_searches:v1';
const SUGGESTED_TERMS = ['Serra da Barriga', 'Café', 'Farmácia', 'Curso', 'Saúde', 'Cultura'];

function loadRecentSearches(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const SearchPage: React.FC = () => {
  const history = useHistory();
  const [query, setQuery] = useState('');
  const [recents, setRecents] = useState<string[]>(loadRecentSearches);
  const { businesses: allBusinesses, events: allEvents, opportunities: allOpportunities, officialPosts: allPosts, tourismPlaces: allTourism } = useCatalog();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { showToast } = useToast();

  const normalized = query.trim().toLowerCase();

  const saveRecentAndOpenResults = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    const next = [clean, ...recents.filter((r) => r.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
    setRecents(next);
    try {
      window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    history.push(`/busca/resultados?q=${encodeURIComponent(clean)}`);
  };

  const results = useMemo(() => {
    if (!normalized) {
      return { businesses: [], events: [], opportunities: [], posts: [], tourism: [], total: 0 };
    }
    const businesses = allBusinesses.filter(
      (b) =>
        b.name.toLowerCase().includes(normalized) ||
        b.category.toLowerCase().includes(normalized) ||
        b.description.toLowerCase().includes(normalized)
    );
    const events = allEvents.filter(
      (e) =>
        e.title.toLowerCase().includes(normalized) ||
        e.category.toLowerCase().includes(normalized) ||
        e.location.toLowerCase().includes(normalized)
    );
    const opportunities = allOpportunities.filter(
      (o) =>
        o.title.toLowerCase().includes(normalized) ||
        o.category.toLowerCase().includes(normalized) ||
        o.organization.toLowerCase().includes(normalized)
    );
    const posts = allPosts.filter(
      (p) =>
        p.title.toLowerCase().includes(normalized) ||
        p.summary.toLowerCase().includes(normalized) ||
        p.category.toLowerCase().includes(normalized)
    );
    const tourism = allTourism.filter(
      (t) =>
        t.name.toLowerCase().includes(normalized) ||
        t.category.toLowerCase().includes(normalized) ||
        t.description.toLowerCase().includes(normalized)
    );

    return {
      businesses,
      events,
      opportunities,
      posts,
      tourism,
      total: businesses.length + events.length + opportunities.length + posts.length + tourism.length,
    };
  }, [allBusinesses, allEvents, allOpportunities, allPosts, allTourism, normalized]);

  return (
    <div className="toca-app-shell" style={{ paddingBottom: '36px' }}>
      <PageHeader title="Buscar na cidade" showBack />

      <div className="toca-container" style={{ marginBottom: '12px' }}>
        <SearchBar
          value={query}
          onChange={setQuery}
          onSubmit={saveRecentAndOpenResults}
          autoFocus
          placeholder="Do que você precisa hoje?"
        />
      </div>

      {!normalized ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', marginTop: '8px' }}>
          {recents.length > 0 && (
            <section className="toca-container" aria-label="Buscas recentes">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: 'var(--toca-text-xs)', fontWeight: 700, color: 'var(--toca-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Recentes
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setRecents([]);
                    window.localStorage.removeItem(RECENT_KEY);
                  }}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--toca-text-secondary)',
                    fontSize: '12px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    cursor: 'pointer',
                  }}
                >
                  <Trash2 size={13} /> Limpar
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {recents.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => saveRecentAndOpenResults(item)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '10px 12px',
                      borderRadius: 'var(--toca-radius-md)',
                      border: '1px solid var(--toca-divider)',
                      backgroundColor: 'var(--toca-surface)',
                      color: 'var(--toca-text-primary)',
                      fontSize: 'var(--toca-text-sm)',
                      cursor: 'pointer',
                    }}
                  >
                    <Clock size={15} color="var(--toca-text-muted)" />
                    <span style={{ flex: 1, textAlign: 'left' }}>{item}</span>
                    <ArrowRight size={15} color="var(--toca-text-muted)" />
                  </button>
                ))}
              </div>
            </section>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <p
              className="toca-container"
              style={{ margin: 0, fontSize: 'var(--toca-text-xs)', fontWeight: 700, color: 'var(--toca-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}
            >
              Buscas populares
            </p>
            <ChipGroup ariaLabel="Sugestões de busca">
              {SUGGESTED_TERMS.map((term) => (
                <Chip key={term} label={term} onClick={() => setQuery(term)} />
              ))}
            </ChipGroup>
          </div>
        </div>
      ) : results.total === 0 ? (
        <div className="toca-container" style={{ marginTop: '16px' }}>
          <StateView kind="no-results" onAction={() => setQuery('')} />
        </div>
      ) : (
        <div className="toca-container" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <p style={{ margin: 0, fontSize: 'var(--toca-text-xs)', color: 'var(--toca-text-secondary)' }}>
              {results.total} resultado{results.total > 1 ? 's' : ''} para <strong>&ldquo;{query}&rdquo;</strong>
            </p>
            <Button
              variant="secondary"
              size="sm"
              rightIcon={<ArrowRight size={14} />}
              onClick={() => saveRecentAndOpenResults(query)}
            >
              Filtrar todos
            </Button>
          </div>

          {results.businesses.map((b) => (
            <BusinessCard
              key={b.id}
              business={b}
              isFavorite={isFavorite('business', b.id)}
              onToggleFavorite={(item) => {
                const added = toggleFavorite('business', item.id);
                showToast(added ? 'Salvo nos favoritos' : 'Removido dos favoritos', added ? 'success' : 'info');
              }}
              onOpen={(item) => history.push(`/estabelecimentos/${item.id}`)}
            />
          ))}

          {results.events.map((e) => (
            <EventCard
              key={e.id}
              event={e}
              isFavorite={isFavorite('event', e.id)}
              onToggleFavorite={(item) => {
                const added = toggleFavorite('event', item.id);
                showToast(added ? 'Salvo nos favoritos' : 'Removido dos favoritos', added ? 'success' : 'info');
              }}
              onOpen={(item) => history.push(`/eventos/${item.id}`)}
            />
          ))}

          {results.opportunities.map((o) => (
            <OpportunityCard
              key={o.id}
              opportunity={o}
              isFavorite={isFavorite('opportunity', o.id)}
              onToggleFavorite={(item) => {
                const added = toggleFavorite('opportunity', item.id);
                showToast(added ? 'Salvo nos favoritos' : 'Removido dos favoritos', added ? 'success' : 'info');
              }}
              onOpen={(item) => history.push(`/oportunidades/${item.id}`)}
            />
          ))}

          {results.posts.map((p) => (
            <ContentCard
              key={p.id}
              post={p}
              onOpen={(item) => history.push(`/prefeitura/${item.id}`)}
            />
          ))}

          {results.tourism.map((t) => (
            <TourismCard
              key={t.id}
              place={t}
              compact={false}
              isFavorite={isFavorite('tourism', t.id)}
              onToggleFavorite={(item) => {
                const added = toggleFavorite('tourism', item.id);
                showToast(added ? 'Salvo nos favoritos' : 'Removido dos favoritos', added ? 'success' : 'info');
              }}
              onOpen={(item) => history.push(`/turismo/${item.id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
