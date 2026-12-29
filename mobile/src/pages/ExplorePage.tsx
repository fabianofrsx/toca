import React, { useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { Grid2X2 } from 'lucide-react';
import {
  Button,
  Chip,
  ChipGroup,
  LoadMore,
  SearchBar,
  SectionHeader,
  StateView,
  useToast,
} from '../components/ui';
import { PageHeader } from '../components/ui/PageHeader';
import { BusinessCard } from '../components/cards';
import { useCatalog } from '../hooks/useCatalog';
import { useFavorites } from '../hooks/useFavorites';
import { BusinessCategory } from '../types/domain';
import { EXPLORE_CATEGORIES } from './CategoriesPage';

const PAGE_SIZE = 4;

export const ExplorePage: React.FC = () => {
  const history = useHistory();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'Todos' | BusinessCategory>('Todos');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const { businesses } = useCatalog();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { showToast } = useToast();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return businesses.filter((biz) => {
      const matchCat = category === 'Todos' || biz.category === category;
      const matchQuery =
        !q ||
        biz.name.toLowerCase().includes(q) ||
        biz.description.toLowerCase().includes(q) ||
        biz.category.toLowerCase().includes(q) ||
        biz.neighborhood.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [businesses, query, category]);

  const visible = filtered.slice(0, visibleCount);

  return (
    <main className="toca-page-scroll">
      <PageHeader
        title="Explorar"
        subtitle="Comércios e serviços em União dos Palmares"
        rightElement={
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Grid2X2 size={15} />}
            onClick={() => history.push('/categorias')}
          >
            Categorias
          </Button>
        }
      />

      <div className="toca-container" style={{ marginBottom: '12px' }}>
        <SearchBar
          value={query}
          onChange={(val) => {
            setQuery(val);
            setVisibleCount(PAGE_SIZE);
          }}
          placeholder="Buscar comércio, bairro ou serviço..."
        />
      </div>

      <ChipGroup ariaLabel="Categorias de estabelecimentos">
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

      <div style={{ marginTop: '14px' }}>
        <SectionHeader
          title="Estabelecimentos locais"
          actionLabel="Lista completa"
          onAction={() =>
            history.push(
              category === 'Todos'
                ? '/estabelecimentos'
                : `/estabelecimentos?categoria=${encodeURIComponent(category)}`
            )
          }
        />
      </div>

      <div className="toca-container" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {visible.length === 0 ? (
          <StateView
            kind="no-results"
            onAction={() => {
              setQuery('');
              setCategory('Todos');
            }}
          />
        ) : (
          <>
            {visible.map((biz) => (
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
              visibleCount={visible.length}
              totalCount={filtered.length}
              onLoadMore={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            />
          </>
        )}
      </div>
    </main>
  );
};
