import React, { useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { Chip, ChipGroup, StateView, useToast } from '../components/ui';
import { PageHeader } from '../components/ui/PageHeader';
import { EventCard } from '../components/cards';
import { useCatalog } from '../hooks/useCatalog';
import { useFavorites } from '../hooks/useFavorites';

const EVENT_FILTERS = [
  'Todos',
  'Hoje',
  'Esta semana',
  'Gratuitos',
  'Música',
  'Cultura',
  'Esportes',
  'Religiosos',
  'Infantil',
  'Outros',
] as const;

type EventFilter = (typeof EVENT_FILTERS)[number];

export const EventsPage: React.FC = () => {
  const history = useHistory();
  const [activeFilter, setActiveFilter] = useState<EventFilter>('Todos');
  const { events } = useCatalog();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { showToast } = useToast();

  const filtered = useMemo(
    () =>
      events.filter((evt) => {
        if (activeFilter === 'Todos') return true;
        if (activeFilter === 'Hoje') return Boolean(evt.isToday);
        if (activeFilter === 'Esta semana') return Boolean(evt.isThisWeek);
        if (activeFilter === 'Gratuitos') return evt.isFree;
        return evt.category === activeFilter;
      }),
    [events, activeFilter]
  );

  return (
    <main className="toca-page-scroll">
      <PageHeader title="Eventos" subtitle="O que está acontecendo na cidade" />

      <ChipGroup ariaLabel="Filtros de eventos">
        {EVENT_FILTERS.map((filter) => (
          <Chip
            key={filter}
            label={filter}
            active={activeFilter === filter}
            onClick={() => setActiveFilter(filter)}
          />
        ))}
      </ChipGroup>

      <div
        className="toca-container"
        style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '14px' }}
      >
        {filtered.length === 0 ? (
          <StateView
            kind="no-events"
            actionLabel="Ver todos os eventos"
            onAction={() => setActiveFilter('Todos')}
          />
        ) : (
          filtered.map((evt) => (
            <EventCard
              key={evt.id}
              event={evt}
              isFavorite={isFavorite('event', evt.id)}
              onToggleFavorite={(item) => {
                const added = toggleFavorite('event', item.id);
                showToast(added ? 'Evento salvo nos favoritos' : 'Removido dos favoritos', added ? 'success' : 'info');
              }}
              onOpen={(item) => history.push(`/eventos/${item.id}`)}
            />
          ))
        )}
      </div>
    </main>
  );
};
