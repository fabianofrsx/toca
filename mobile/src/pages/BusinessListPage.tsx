import React, { useMemo, useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { Chip, ChipGroup, LoadMore, SearchBar, StateView, useToast } from '../components/ui';
import { PageHeader } from '../components/ui/PageHeader';
import { BusinessCard } from '../components/cards';
import { useCatalog } from '../hooks/useCatalog';
import { useFavorites } from '../hooks/useFavorites';
import { BusinessCategory } from '../types/domain';
import { EXPLORE_CATEGORIES } from './CategoriesPage';

const PAGE_SIZE = 4;

export const BusinessListPage: React.FC = () => {
  const history = useHistory();
  const location = useLocation();
  const { businesses } = useCatalog();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { showToast } = useToast();

  const initialCategory = useMemo<'Todos' | BusinessCategory>(() => {
    const raw = new URLSearchParams(location.search).get('categoria');
    const valid = EXPLORE_CATEGORIES.some((c) => c.name === raw);
    return valid ? (raw as BusinessCategory) : 'Todos';
  }, [location.search]);

  const [category, setCategory] = useState<'Todos' | BusinessCategory>(initialCategory);
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return businesses.filter((biz) => {
      const matchCat = category === 'Todos' || biz.category === category;
      const matchQ =
        !q ||
        biz.name.toLowerCase().includes(q) ||
        biz.description.toLowerCase().includes(q) ||
        biz.neighborhood.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [businesses, category, query]);

  const visibleItems = filtered.slice(0, visibleCount);

  return (
    <div className="toca-app-shell" style={{ paddingBottom: '36px' }}>
      <PageHeader
        title={category === 'Todos' ? 'Estabelecimentos' : category}
        subtitle={`${filtered.length} ${filtered.length === 1 ? 'estabelecimento encontrado' : 'estabelecimentos encontrados'}`}
        showBack
      />

      <div className="toca-container" style={{ marginBottom: '12px' }}>
        <SearchBar
          value={query}
          onChange={(val) => {
            setQuery(val);
            setVisibleCount(PAGE_SIZE);
          }}
          placeholder="Filtrar por nome ou bairro..."
        />
      </div>

      <ChipGroup ariaLabel="Filtrar estabelecimentos por categoria">
        <Chip
          label="Todos"
          active={category === 'Todos'}
          onClick={() => {
            setCategory('Todos');
            setVisibleCount(PAGE_SIZE);
          }}
        />
        {EXPLORE_CATEGORIES.map((cat) => (
          <Chip
            key={cat.name}
            label={cat.name}
            active={category === cat.name}
            onClick={() => {
              setCategory(cat.name);
              setVisibleCount(PAGE_SIZE);
            }}
          />
        ))}
      </ChipGroup>

      <div className="toca-container" style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '14px' }}>
        {visibleItems.length === 0 ? (
          <StateView
            kind="no-results"
            onAction={() => {
              setQuery('');
              setCategory('Todos');
            }}
          />
        ) : (
          <>
            {visibleItems.map((biz) => (
              <BusinessCard
                key={biz.id}
                business={biz}
                isFavorite={isFavorite('business', biz.id)}
                onToggleFavorite={(item) => {
                  const added = toggleFavorite('business', item.id);
                  showToast(added ? 'Estabelecimento salvo' : 'Removido dos favoritos', added ? 'success' : 'info');
                }}
                onOpen={(item) => history.push(`/estabelecimentos/${item.id}`)}
              />
            ))}
            <LoadMore
              visibleCount={visibleItems.length}
              totalCount={filtered.length}
              onLoadMore={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            />
          </>
        )}
      </div>
    </div>
  );
};
