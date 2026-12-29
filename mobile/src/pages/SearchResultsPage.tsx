import React, { useMemo, useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { SearchBar, StateView, Tabs, useToast } from '../components/ui';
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

type ResultTab = 'all' | 'business' | 'event' | 'opportunity' | 'post' | 'tourism';

export const SearchResultsPage: React.FC = () => {
  const history = useHistory();
  const location = useLocation();
  const initialQuery = new URLSearchParams(location.search).get('q') ?? '';
  const [query, setQuery] = useState(initialQuery);
  const [tab, setTab] = useState<ResultTab>('all');
  const { businesses: allBusinesses, events: allEvents, opportunities: allOpportunities, officialPosts: allPosts, tourismPlaces: allTourism } = useCatalog();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { showToast } = useToast();

  const normalized = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!normalized) {
      return {
        businesses: [],
        events: [],
        opportunities: [],
        posts: [],
        tourism: [],
        total: 0,
      };
    }

    const businesses = allBusinesses.filter(
      (b) =>
        b.name.toLowerCase().includes(normalized) ||
        b.category.toLowerCase().includes(normalized) ||
        b.description.toLowerCase().includes(normalized) ||
        b.neighborhood.toLowerCase().includes(normalized)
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

  const show = (key: Exclude<ResultTab, 'all'>) => tab === 'all' || tab === key;

  return (
    <div className="toca-app-shell" style={{ paddingBottom: '36px' }}>
      <PageHeader
        title="Resultados da busca"
        subtitle={
          normalized
            ? `${results.total} ${results.total === 1 ? 'item encontrado' : 'itens encontrados'}`
            : 'Digite um termo para pesquisar'
        }
        showBack
      />

      <div className="toca-container" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <SearchBar
          value={query}
          onChange={setQuery}
          onSubmit={(val) =>
            history.replace(`/busca/resultados?q=${encodeURIComponent(val.trim())}`)
          }
          placeholder="Do que você precisa hoje?"
        />

        {results.total > 0 && (
          <Tabs<ResultTab>
            value={tab}
            onChange={setTab}
            ariaLabel="Filtrar resultados por seção"
            options={[
              { value: 'all', label: 'Todos', count: results.total },
              { value: 'business', label: 'Comércios', count: results.businesses.length },
              { value: 'event', label: 'Eventos', count: results.events.length },
              { value: 'opportunity', label: 'Vagas/Cursos', count: results.opportunities.length },
              { value: 'post', label: 'Prefeitura', count: results.posts.length },
              { value: 'tourism', label: 'Turismo', count: results.tourism.length },
            ]}
          />
        )}

        {results.total === 0 ? (
          <StateView
            kind="no-results"
            onAction={() => {
              setQuery('');
              history.push('/busca');
            }}
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '4px' }}>
            {show('business') &&
              results.businesses.map((b) => (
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

            {show('event') &&
              results.events.map((e) => (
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

            {show('opportunity') &&
              results.opportunities.map((o) => (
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

            {show('post') &&
              results.posts.map((p) => (
                <ContentCard
                  key={p.id}
                  post={p}
                  onOpen={(item) => history.push(`/prefeitura/${item.id}`)}
                />
              ))}

            {show('tourism') &&
              results.tourism.map((t) => (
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
    </div>
  );
};
