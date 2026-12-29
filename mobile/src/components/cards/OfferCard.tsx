import React from 'react';
import { Clock, Heart, Store } from 'lucide-react';
import { Offer } from '../../types/domain';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export interface OfferCardProps {
  offer: Offer;
  isFavorite: boolean;
  onToggleFavorite: (offer: Offer) => void;
  onOpen: (offer: Offer) => void;
}

export const OfferCard: React.FC<OfferCardProps> = ({
  offer,
  isFavorite,
  onToggleFavorite,
  onOpen,
}) => (
  <article
    style={{
      width: '252px',
      flexShrink: 0,
      scrollSnapAlign: 'start',
      backgroundColor: 'var(--toca-surface)',
      borderRadius: 'var(--toca-radius-lg)',
      overflow: 'hidden',
      boxShadow: 'var(--toca-shadow-sm)',
      display: 'flex',
      flexDirection: 'column',
    }}
  >
    <div style={{ position: 'relative', height: '132px', overflow: 'hidden' }}>
      <img
        src={offer.imageUrl}
        alt={offer.title}
        loading="lazy"
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
      />
      <div style={{ position: 'absolute', top: '10px', left: '10px', display: 'flex', gap: '6px' }}>
        {offer.highlightBadge && (
          <Badge
            variant="success"
            style={{
              backgroundColor: 'var(--toca-success)',
              color: '#FFFFFF',
            }}
          >
            {offer.highlightBadge}
          </Badge>
        )}
        {offer.isSponsored && <Badge variant="sponsored">Patrocinado</Badge>}
      </div>
      <button
        type="button"
        onClick={() => onToggleFavorite(offer)}
        aria-label={isFavorite ? 'Remover oferta dos favoritos' : 'Salvar oferta nos favoritos'}
        aria-pressed={isFavorite}
        style={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          width: '34px',
          height: '34px',
          borderRadius: '50%',
          border: 'none',
          backgroundColor: 'rgba(255, 255, 255, 0.92)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
        }}
      >
        <Heart
          size={16}
          color={isFavorite ? 'var(--toca-error)' : 'var(--toca-text-primary)'}
          fill={isFavorite ? 'var(--toca-error)' : 'none'}
        />
      </button>
    </div>

    <div
      style={{
        padding: '13px 14px 14px',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        flex: 1,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '5px',
          fontSize: 'var(--toca-text-xs)',
          fontWeight: 600,
          color: 'var(--toca-accent)',
        }}
      >
        <Store size={13} aria-hidden="true" />
        <span className="toca-clamp-1">{offer.businessName}</span>
      </div>
      <h3
        className="toca-clamp-2"
        style={{
          margin: 0,
          fontSize: 'var(--toca-text-base)',
          fontWeight: 700,
          color: 'var(--toca-text-primary)',
          lineHeight: 1.3,
        }}
      >
        {offer.title}
      </h3>
      <p
        className="toca-clamp-2"
        style={{
          margin: 0,
          fontSize: 'var(--toca-text-xs)',
          color: 'var(--toca-text-secondary)',
          lineHeight: 1.45,
          flex: 1,
        }}
      >
        {offer.description}
      </p>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '5px',
          fontSize: '11.5px',
          color: 'var(--toca-text-muted)',
          marginTop: '2px',
        }}
      >
        <Clock size={12} aria-hidden="true" />
        <span>Válida até {offer.validUntil}</span>
      </div>
      <Button
        variant="secondary"
        size="sm"
        fullWidth
        onClick={() => onOpen(offer)}
        style={{ marginTop: '6px' }}
      >
        Ver oferta
      </Button>
    </div>
  </article>
);
