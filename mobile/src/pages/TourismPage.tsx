import React, { useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { Chip, ChipGroup, StateView, useToast } from '../components/ui';
import { PageHeader } from '../components/ui/PageHeader';
import { TourismCard } from '../components/cards';
import { useCatalog } from '../hooks/useCatalog';
import { useFavorites } from '../hooks/useFavorites';
import { TourismCategory } from '../types/domain';

const TOURISM_CATEGORIES: ('Todos' | TourismCategory)[] = [
  'Todos',
  'Pontos históricos',
  'Cultura',
  'Natureza',
  'Gastronomia',
  'Hospedagem',
  'Lazer',
];

export const TourismPage: React.FC = () => {
  const history = useHistory();
  const [category, setCategory] = useState<'Todos' | TourismCategory>('Todos');
  const { tourismPlaces } = useCatalog();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { showToast } = useToast();

  const filtered = useMemo(
    () =>
      tourismPlaces.filter(
        (place) => category === 'Todos' || place.category === category
      ),
    [tourismPlaces, category]
  );

  return (
    <div className="toca-app-shell" style={{ paddingBottom: '36px' }}>
      <PageHeader title="Turismo" subtitle="Conheça União dos Palmares" showBack />

      <ChipGroup ariaLabel="Categorias de turismo">
        {TOURISM_CATEGORIES.map((cat) => (
          <Chip
            key={cat}
            label={cat}
            active={category === cat}
            onClick={() => setCategory(cat)}
          />
        ))}
      </ChipGroup>

      <div className="toca-container" style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '14px' }}>
        {filtered.length === 0 ? (
          <StateView kind="no-results" onAction={() => setCategory('Todos')} />
        ) : (
          filtered.map((place) => (
            <TourismCard
              key={place.id}
              place={place}
              compact={false}
              isFavorite={isFavorite('tourism', place.id)}
              onToggleFavorite={(item) => {
                const added = toggleFavorite('tourism', item.id);
                showToast(added ? 'Ponto turístico salvo' : 'Removido dos favoritos', added ? 'success' : 'info');
              }}
              onOpen={(item) => history.push(`/turismo/${item.id}`)}
            />
          ))
        )}
      </div>
    </div>
  );
};
