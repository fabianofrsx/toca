import React, { useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { StateView, Tabs, useToast } from '../components/ui';
import { PageHeader } from '../components/ui/PageHeader';
import {
  BusinessCard,
  EventCard,
  OfferCard,
  OpportunityCard,
  TourismCard,
} from '../components/cards';
import { DetailSheet, SelectedEntity } from '../components/modals/DetailSheet';
import { useFavorites } from '../hooks/useFavorites';
import { useCatalog } from '../hooks/useCatalog';
import { FavoriteEntityType } from '../types/domain';

type FavTab = 'all' | FavoriteEntityType;

export const FavoritesPage: React.FC = () => {
  const history = useHistory();
  const { favorites, isFavorite, toggleFavorite, countByType } = useFavorites();
  const { showToast } = useToast();
  const [tab, setTab] = useState<FavTab>('all');
  const [selected, setSelected] = useState<SelectedEntity>(null);

  const { businesses, events, offers, opportunities, tourismPlaces } = useCatalog();
  const favBusinesses = useMemo(
    () => businesses.filter((b) => isFavorite('business', b.id)),
    [businesses, isFavorite]
  );
  const favEvents = useMemo(
    () => events.filter((e) => isFavorite('event', e.id)),
    [events, isFavorite]
  );
  const favOffers = useMemo(
    () => offers.filter((o) => isFavorite('offer', o.id)),
    [offers, isFavorite]
  );
  const favOpportunities = useMemo(
    () => opportunities.filter((o) => isFavorite('opportunity', o.id)),
    [opportunities, isFavorite]
  );
  const favTourism = useMemo(
    () => tourismPlaces.filter((t) => isFavorite('tourism', t.id)),
    [tourismPlaces, isFavorite]
  );

  const showSection = (type: FavoriteEntityType) => tab === 'all' || tab === type;
  const hasVisibleItems =
    (showSection('business') && favBusinesses.length > 0) ||
    (showSection('event') && favEvents.length > 0) ||
    (showSection('offer') && favOffers.length > 0) ||
    (showSection('opportunity') && favOpportunities.length > 0) ||
    (showSection('tourism') && favTourism.length > 0);

  return (
    <main className="toca-page-scroll">
      <PageHeader
        title="Favoritos"
        subtitle="Salvos no seu dispositivo · Sincronizável ao criar conta"
      />

      <div className="toca-container" style={{ marginBottom: '16px' }}>
        <Tabs<FavTab>
          value={tab}
          onChange={setTab}
          options={[
            { value: 'all', label: 'Todos', count: favorites.length },
            { value: 'business', label: 'Comércios', count: countByType('business') },
            { value: 'event', label: 'Eventos', count: countByType('event') },
            { value: 'offer', label: 'Ofertas', count: countByType('offer') },
            { value: 'opportunity', label: 'Vagas/Cursos', count: countByType('opportunity') },
            { value: 'tourism', label: 'Turismo', count: countByType('tourism') },
          ]}
        />
      </div>

      <div className="toca-container" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {!hasVisibleItems ? (
          <StateView
            kind="no-favorites"
            onAction={() => history.push('/tabs/explorar')}
          />
        ) : (
          <>
            {showSection('business') &&
              favBusinesses.map((biz) => (
                <BusinessCard
                  key={biz.id}
                  business={biz}
                  isFavorite
                  onToggleFavorite={(item) => {
                    toggleFavorite('business', item.id);
                    showToast('Removido dos favoritos', 'info');
                  }}
                  onOpen={(item) => history.push(`/estabelecimentos/${item.id}`)}
                />
              ))}

            {showSection('event') &&
              favEvents.map((evt) => (
                <EventCard
                  key={evt.id}
                  event={evt}
                  isFavorite
                  onToggleFavorite={(item) => {
                    toggleFavorite('event', item.id);
                    showToast('Removido dos favoritos', 'info');
                  }}
                  onOpen={(item) => history.push(`/eventos/${item.id}`)}
                />
              ))}

            {showSection('offer') &&
              favOffers.map((offer) => (
                <OfferCard
                  key={offer.id}
                  offer={offer}
                  isFavorite
                  onToggleFavorite={(item) => {
                    toggleFavorite('offer', item.id);
                    showToast('Removida dos favoritos', 'info');
                  }}
                  onOpen={(item) => setSelected({ type: 'offer', data: item })}
                />
              ))}

            {showSection('opportunity') &&
              favOpportunities.map((opp) => (
                <OpportunityCard
                  key={opp.id}
                  opportunity={opp}
                  isFavorite
                  onToggleFavorite={(item) => {
                    toggleFavorite('opportunity', item.id);
                    showToast('Removida dos favoritos', 'info');
                  }}
                  onOpen={(item) => history.push(`/oportunidades/${item.id}`)}
                />
              ))}

            {showSection('tourism') &&
              favTourism.map((place) => (
                <TourismCard
                  key={place.id}
                  place={place}
                  compact={false}
                  isFavorite
                  onToggleFavorite={(item) => {
                    toggleFavorite('tourism', item.id);
                    showToast('Removido dos favoritos', 'info');
                  }}
                  onOpen={(item) => history.push(`/turismo/${item.id}`)}
                />
              ))}
          </>
        )}
      </div>

      <DetailSheet selected={selected} onClose={() => setSelected(null)} />
    </main>
  );
};
