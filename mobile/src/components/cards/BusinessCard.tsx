import React from 'react';
import { Clock, Heart, MapPin } from 'lucide-react';
import { Business } from '../../types/domain';
import { Badge } from '../ui/Badge';

export interface BusinessCardProps {
  business: Business;
  isFavorite: boolean;
  onToggleFavorite: (business: Business) => void;
  onOpen: (business: Business) => void;
}

export const BusinessCard: React.FC<BusinessCardProps> = ({
  business,
  isFavorite,
  onToggleFavorite,
  onOpen,
}) => (
  <article
    onClick={() => onOpen(business)}
    role="button"
    tabIndex={0}
    onKeyDown={(e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onOpen(business);
      }
    }}
    className="toca-pressable"
    style={{
      backgroundColor: 'var(--toca-surface)',
      borderRadius: 'var(--toca-radius-lg)',
      padding: '12px',
      boxShadow: 'var(--toca-shadow-sm)',
      display: 'flex',
      gap: '12px',
      alignItems: 'center',
      cursor: 'pointer',
    }}
  >
    <img
      src={business.coverImage}
      alt={business.name}
      loading="lazy"
      style={{
        width: '86px',
        height: '86px',
        borderRadius: 'var(--toca-radius-md)',
        objectFit: 'cover',
        flexShrink: 0,
      }}
    />

    <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
        <Badge variant="default">{business.category}</Badge>
        {business.isSponsored && <Badge variant="sponsored">Patrocinado</Badge>}
      </div>

      <h3
        className="toca-clamp-2"
        style={{
          margin: 0,
          fontSize: 'var(--toca-text-base)',
          fontWeight: 700,
          lineHeight: 1.25,
          color: 'var(--toca-text-primary)',
          letterSpacing: '-0.015em',
        }}
      >
        {business.name}
      </h3>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          fontSize: 'var(--toca-text-xs)',
          color: 'var(--toca-text-secondary)',
        }}
      >
        <MapPin size={12} aria-hidden="true" style={{ flexShrink: 0 }} />
        <span className="toca-clamp-1">{business.neighborhood}</span>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '5px',
          fontSize: '11.5px',
          fontWeight: 600,
          color: business.isOpenNow ? 'var(--toca-success)' : 'var(--toca-text-muted)',
        }}
      >
        <Clock size={12} aria-hidden="true" />
        <span>{business.isOpenNow ? 'Aberto agora' : 'Fechado'}</span>
        <span style={{ color: 'var(--toca-text-muted)', fontWeight: 400 }}>
          · {business.openingHours}
        </span>
      </div>
    </div>

    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onToggleFavorite(business);
      }}
      aria-label={isFavorite ? `Remover ${business.name} dos favoritos` : `Salvar ${business.name} nos favoritos`}
      aria-pressed={isFavorite}
      style={{
        width: '36px',
        height: '36px',
        borderRadius: '50%',
        border: 'none',
        backgroundColor: 'var(--toca-surface-subtle)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        flexShrink: 0,
        alignSelf: 'flex-start',
      }}
    >
      <Heart
        size={17}
        color={isFavorite ? 'var(--toca-error)' : 'var(--toca-text-secondary)'}
        fill={isFavorite ? 'var(--toca-error)' : 'none'}
      />
    </button>
  </article>
);
