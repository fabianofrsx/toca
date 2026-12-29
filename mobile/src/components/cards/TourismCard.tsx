import React from 'react';
import { Heart, MapPin } from 'lucide-react';
import { TourismPlace } from '../../types/domain';

export interface TourismCardProps {
  place: TourismPlace;
  isFavorite: boolean;
  onToggleFavorite: (place: TourismPlace) => void;
  onOpen: (place: TourismPlace) => void;
  compact?: boolean;
}

export const TourismCard: React.FC<TourismCardProps> = ({
  place,
  isFavorite,
  onToggleFavorite,
  onOpen,
  compact = true,
}) => (
  <article
    onClick={() => onOpen(place)}
    role="button"
    tabIndex={0}
    onKeyDown={(e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onOpen(place);
      }
    }}
    className="toca-pressable"
    style={{
      position: 'relative',
      width: compact ? '236px' : '100%',
      height: compact ? '210px' : '220px',
      flexShrink: 0,
      scrollSnapAlign: 'start',
      borderRadius: 'var(--toca-radius-xl)',
      overflow: 'hidden',
      boxShadow: 'var(--toca-shadow-md)',
      cursor: 'pointer',
      backgroundColor: '#17212B',
    }}
  >
    <img
      src={place.coverImage}
      alt={place.name}
      loading="lazy"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        objectFit: 'cover',
      }}
    />
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        background:
          'linear-gradient(180deg, rgba(16, 24, 34, 0.08) 0%, rgba(16, 24, 34, 0.18) 45%, rgba(16, 24, 34, 0.84) 100%)',
      }}
    />

    <div
      style={{
        position: 'relative',
        zIndex: 1,
        height: '100%',
        padding: '12px 14px 14px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span
          style={{
            padding: '4px 10px',
            borderRadius: 'var(--toca-radius-pill)',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            color: 'var(--toca-text-primary)',
            fontSize: '11px',
            fontWeight: 700,
          }}
        >
          {place.category}
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(place);
          }}
          aria-label={isFavorite ? 'Remover local dos favoritos' : 'Salvar local nos favoritos'}
          aria-pressed={isFavorite}
          style={{
            width: '34px',
            height: '34px',
            borderRadius: '50%',
            border: 'none',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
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

      <div style={{ color: '#FFFFFF' }}>
        <h3
          className="toca-clamp-2"
          style={{
            margin: 0,
            fontSize: 'var(--toca-text-md)',
            fontWeight: 700,
            lineHeight: 1.25,
          }}
        >
          {place.name}
        </h3>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            marginTop: '4px',
            fontSize: '11.5px',
            color: 'rgba(255, 255, 255, 0.85)',
          }}
        >
          <MapPin size={12} aria-hidden="true" />
          <span className="toca-clamp-1">{place.shortDescription}</span>
        </div>
      </div>
    </div>
  </article>
);
