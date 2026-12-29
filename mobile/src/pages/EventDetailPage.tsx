import React, { useMemo, useState } from 'react';
import { useHistory, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  Heart,
  MapPin,
  Navigation,
  Share2,
  UserCheck,
} from 'lucide-react';
import { Badge, Button, StateView, useToast } from '../components/ui';
import { useCatalog } from '../hooks/useCatalog';
import { useFavorites } from '../hooks/useFavorites';
import { openExternalUrl, openMapsLocation, shareContentItem } from '../utils/actions';

export const EventDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const history = useHistory();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { showToast } = useToast();

  const { events } = useCatalog();
  const event = useMemo(() => events.find((e) => e.id === id), [events, id]);
  const [photoIdx, setPhotoIdx] = useState(0);

  if (!event) {
    return (
      <div className="toca-app-shell toca-container" style={{ paddingTop: '32px' }}>
        <StateView kind="unavailable" onAction={() => history.replace('/tabs/eventos')} />
      </div>
    );
  }

  const gallery = event.gallery.length > 0 ? event.gallery : [event.coverImage];
  const currentPhoto = gallery[photoIdx] ?? event.coverImage;
  const fav = isFavorite('event', event.id);

  const handleShare = async () => {
    const status = await shareContentItem({
      title: event.title,
      text: `${event.dateLabel} às ${event.timeLabel} — ${event.location}`,
    });
    if (status === 'copied') showToast('Evento copiado para compartilhar', 'success');
  };

  return (
    <div className="toca-app-shell" style={{ paddingBottom: '40px' }}>
      <div style={{ position: 'relative', height: '256px', backgroundColor: '#17212B' }}>
        <img
          src={currentPhoto}
          alt={event.title}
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
            onClick={() => (history.length > 1 ? history.goBack() : history.replace('/tabs/eventos'))}
            aria-label="Voltar"
            className="toca-pressable"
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
              aria-label="Compartilhar evento"
              className="toca-pressable"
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
                const added = toggleFavorite('event', event.id);
                showToast(added ? 'Evento salvo nos favoritos' : 'Removido dos favoritos', added ? 'success' : 'info');
              }}
              aria-label={fav ? 'Remover evento dos favoritos' : 'Salvar evento nos favoritos'}
              aria-pressed={fav}
              className="toca-pressable"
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
            <Badge variant="accent">{event.category}</Badge>
            {event.isFree && <Badge variant="success">Entrada gratuita</Badge>}
            {event.isSponsored && <Badge variant="sponsored">Patrocinado</Badge>}
            {event.isDemo && <Badge variant="demo">Demo</Badge>}
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: 'var(--toca-text-xl)',
              fontWeight: 700,
              letterSpacing: '-0.02em',
              lineHeight: 1.24,
            }}
          >
            {event.title}
          </h1>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: 'var(--toca-text-sm)', color: 'var(--toca-text-secondary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Calendar size={17} color="var(--toca-accent)" />
              <span>
                <strong style={{ color: 'var(--toca-text-primary)' }}>{event.dateLabel}</strong> às {event.timeLabel}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
              <MapPin size={17} color="var(--toca-accent)" style={{ marginTop: '2px', flexShrink: 0 }} />
              <span>
                <strong style={{ color: 'var(--toca-text-primary)' }}>{event.location}</strong> — {event.address}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <UserCheck size={17} color="var(--toca-accent)" />
              <span>Organização: {event.organizer}</span>
            </div>
          </div>

          <p
            style={{
              margin: '4px 0 0',
              fontSize: 'var(--toca-text-base)',
              color: 'var(--toca-text-primary)',
              lineHeight: 1.65,
            }}
          >
            {event.description}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '6px' }}>
            <Button
              variant="primary"
              fullWidth
              leftIcon={<Navigation size={17} />}
              onClick={() => {
                openMapsLocation(event.latitude, event.longitude, event.location);
                showToast('Abrindo localização no mapa', 'info');
              }}
            >
              Abrir localização no mapa
            </Button>

            {event.registrationUrl && (
              <Button
                variant="secondary"
                fullWidth
                rightIcon={<ExternalLink size={16} />}
                onClick={() => openExternalUrl(event.registrationUrl!)}
              >
                Acessar link de inscrição
              </Button>
            )}
          </div>
        </section>

        {gallery.length > 1 && (
          <section aria-label="Galeria do evento">
            <h2 style={{ margin: '0 0 10px', fontSize: 'var(--toca-text-md)', fontWeight: 700 }}>
              Fotos do evento
            </h2>
            <div style={{ display: 'flex', gap: '10px', overflowX: 'auto' }}>
              {gallery.map((photo, idx) => (
                <button
                  key={`${photo}-${idx}`}
                  type="button"
                  onClick={() => setPhotoIdx(idx)}
                  aria-label={`Ver imagem ${idx + 1}`}
                  style={{
                    padding: 0,
                    border: idx === photoIdx ? '2.5px solid var(--toca-accent)' : '1px solid var(--toca-divider)',
                    borderRadius: 'var(--toca-radius-md)',
                    overflow: 'hidden',
                    width: '88px',
                    height: '66px',
                    flexShrink: 0,
                    cursor: 'pointer',
                  }}
                >
                  <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
