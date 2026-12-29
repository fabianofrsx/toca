import React, { useMemo } from 'react';
import { useHistory, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  Compass,
  Heart,
  MapPin,
  Navigation,
  Phone,
  Share2,
} from 'lucide-react';
import { Badge, Button, StateView, useToast } from '../components/ui';
import { useCatalog } from '../hooks/useCatalog';
import { useFavorites } from '../hooks/useFavorites';
import { openMapsLocation, openPhoneDialer, shareContentItem } from '../utils/actions';

export const TourismDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const history = useHistory();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { showToast } = useToast();

  const { tourismPlaces } = useCatalog();
  const place = useMemo(() => tourismPlaces.find((t) => t.id === id), [tourismPlaces, id]);

  if (!place) {
    return (
      <div className="toca-app-shell toca-container" style={{ paddingTop: '32px' }}>
        <StateView kind="unavailable" onAction={() => history.replace('/turismo')} />
      </div>
    );
  }

  const fav = isFavorite('tourism', place.id);

  const handleShare = async () => {
    const status = await shareContentItem({
      title: place.name,
      text: `${place.shortDescription} — ${place.address}`,
    });
    if (status === 'copied') showToast('Ponto turístico copiado para compartilhar', 'success');
  };

  return (
    <div className="toca-app-shell" style={{ paddingBottom: '40px' }}>
      <div style={{ position: 'relative', height: '268px', backgroundColor: '#17212B' }}>
        <img
          src={place.coverImage}
          alt={place.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(16, 24, 34, 0.45) 0%, rgba(16, 24, 34, 0) 45%, rgba(16, 24, 34, 0.35) 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '14px',
            left: '14px',
            right: '14px',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <button
            type="button"
            onClick={() => (history.length > 1 ? history.goBack() : history.replace('/turismo'))}
            aria-label="Voltar"
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              border: 'none',
              backgroundColor: 'rgba(255, 255, 255, 0.94)',
              color: 'var(--toca-text-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: 'var(--toca-shadow-sm)',
            }}
          >
            <ArrowLeft size={19} />
          </button>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={handleShare}
              aria-label="Compartilhar local"
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                border: 'none',
                backgroundColor: 'rgba(255, 255, 255, 0.94)',
                color: 'var(--toca-text-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: 'var(--toca-shadow-sm)',
              }}
            >
              <Share2 size={18} />
            </button>
            <button
              type="button"
              onClick={() => {
                const added = toggleFavorite('tourism', place.id);
                showToast(added ? 'Ponto turístico salvo' : 'Removido dos favoritos', added ? 'success' : 'info');
              }}
              aria-label={fav ? 'Remover dos favoritos' : 'Favoritar ponto turístico'}
              aria-pressed={fav}
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                border: 'none',
                backgroundColor: 'rgba(255, 255, 255, 0.94)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: 'var(--toca-shadow-sm)',
              }}
            >
              <Heart
                size={18}
                color={fav ? 'var(--toca-error)' : 'var(--toca-text-primary)'}
                fill={fav ? 'var(--toca-error)' : 'none'}
              />
            </button>
          </div>
        </div>
      </div>

      <div
        className="toca-container"
        style={{ marginTop: '-24px', position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', gap: '16px' }}
      >
        <section
          style={{
            backgroundColor: 'var(--toca-surface)',
            borderRadius: 'var(--toca-radius-xl)',
            padding: '18px',
            boxShadow: 'var(--toca-shadow-md)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            <Badge variant="accent">{place.category}</Badge>
            {place.isDemo && <Badge variant="demo">Conteúdo demonstrativo</Badge>}
          </div>

          <h1 style={{ margin: 0, fontSize: 'var(--toca-text-xl)', fontWeight: 700, lineHeight: 1.24 }}>
            {place.name}
          </h1>

          <p style={{ margin: 0, fontSize: 'var(--toca-text-base)', color: 'var(--toca-text-primary)', lineHeight: 1.65 }}>
            {place.description}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: 'var(--toca-text-sm)', color: 'var(--toca-text-secondary)', paddingTop: '6px', borderTop: '1px solid var(--toca-divider)' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
              <MapPin size={17} color="var(--toca-accent)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{place.address}</span>
            </div>
            {place.openingHours && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Clock size={17} color="var(--toca-accent)" />
                <span>{place.openingHours}</span>
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
              <Compass size={17} color="var(--toca-accent)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>
                <strong style={{ color: 'var(--toca-text-primary)' }}>Informações de acesso:</strong> {place.accessInfo}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
            <Button
              variant="primary"
              style={{ flex: 1 }}
              leftIcon={<Navigation size={17} />}
              onClick={() => {
                openMapsLocation(place.latitude, place.longitude, place.name);
                showToast('Abrindo rotas no aplicativo de mapas', 'info');
              }}
            >
              Como chegar
            </Button>
            {place.contact && (
              <Button
                variant="secondary"
                leftIcon={<Phone size={16} />}
                onClick={() => openPhoneDialer(place.contact!)}
              >
                Contato
              </Button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
