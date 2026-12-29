import React, { useMemo, useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { Chip, ChipGroup, StateView, useToast } from '../components/ui';
import { PageHeader } from '../components/ui/PageHeader';
import { OpportunityCard } from '../components/cards';
import { useCatalog } from '../hooks/useCatalog';
import { useFavorites } from '../hooks/useFavorites';
import { OpportunityCategory } from '../types/domain';

const OPP_CATEGORIES: ('Todas' | OpportunityCategory)[] = [
  'Todas',
  'Empregos',
  'Estágios',
  'Cursos gratuitos',
  'Capacitação profissional',
  'Concursos',
  'Programas e seleções',
];

export const OpportunitiesPage: React.FC = () => {
  const history = useHistory();
  const location = useLocation();
  const initialCat = useMemo<'Todas' | OpportunityCategory>(() => {
    const param = new URLSearchParams(location.search).get('categoria');
    if (param === 'Empregos') return 'Empregos';
    if (param === 'Cursos') return 'Cursos gratuitos';
    return 'Todas';
  }, [location.search]);

  const [category, setCategory] = useState<'Todas' | OpportunityCategory>(initialCat);
  const { opportunities } = useCatalog();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { showToast } = useToast();

  const filtered = useMemo(
    () =>
      opportunities.filter(
        (opp) => category === 'Todas' || opp.category === category
      ),
    [opportunities, category]
  );

  return (
    <div className="toca-app-shell" style={{ paddingBottom: '36px' }}>
      <PageHeader title="Oportunidades" subtitle="Vagas de emprego, cursos e seleções" showBack />

      <ChipGroup ariaLabel="Categorias de oportunidades">
        {OPP_CATEGORIES.map((cat) => (
          <Chip
            key={cat}
            label={cat}
            active={category === cat}
            onClick={() => setCategory(cat)}
          />
        ))}
      </ChipGroup>

      <div className="toca-container" style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '14px' }}>
        {filtered.length === 0 ? (
          <StateView
            kind="no-opportunities"
            actionLabel="Ver todas"
            onAction={() => setCategory('Todas')}
          />
        ) : (
          filtered.map((opp) => (
            <OpportunityCard
              key={opp.id}
              opportunity={opp}
              isFavorite={isFavorite('opportunity', opp.id)}
              onToggleFavorite={(item) => {
                const added = toggleFavorite('opportunity', item.id);
                showToast(added ? 'Oportunidade salva' : 'Removida dos favoritos', added ? 'success' : 'info');
              }}
              onOpen={(item) => history.push(`/oportunidades/${item.id}`)}
            />
          ))
        )}
      </div>
    </div>
  );
};
