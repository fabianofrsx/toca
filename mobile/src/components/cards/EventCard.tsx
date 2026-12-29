import React, { useState } from 'react';
import { Heart } from 'lucide-react';
import { EventItem } from '../../types/domain';
import { Badge } from '../ui/Badge';

export interface EventCardProps {
  event: EventItem;
  isFavorite: boolean;
  onToggleFavorite: (event: EventItem) => void;
  onOpen: (event: EventItem) => void;
  compact?: boolean;
}

export const EventCard: React.FC<EventCardProps> = ({
  event,
  isFavorite,
  onToggleFavorite,
  onOpen,
  compact = false,
}) => {
  const [popping, setPopping] = useState(false);

  const handleHeart = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPopping(true);
    onToggleFavorite(event);
    window.setTimeout(() => setPopping(false), 280);
  };

  return (
    <article
      onClick={() => onOpen(event)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(event);
        }
      }}
      className="toca-pressable"
      style={{
        width: compact ? '300px' : '100%',
        flexGrow: compact ? 1 : 0,
        flexShrink: 0,
        scrollSnapAlign: 'start',
        backgroundColor: 'transparent',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ position: 'relative', height: compact ? '176px' : '196px', overflow: 'hidden', borderRadius: '18px' }}>
        <img
          src={event.coverImage}
          alt={event.title}
          loading="lazy"
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
        <div
          style={{
            position: 'absolute',
            top: '10px',
            left: '10px',
            display: 'flex',
            gap: '6px',
            flexWrap: 'wrap',
          }}
        >
          {event.isSponsored && <Badge variant="sponsored">Patrocinado</Badge>}
        </div>

        <button
          type="button"
          onClick={handleHeart}
          aria-label={isFavorite ? `Remover ${event.title} dos favoritos` : `Salvar ${event.title} nos favoritos`}
          aria-pressed={isFavorite}
          className={popping ? 'toca-heart-pop' : undefined}
          style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            border: 'none',
            backgroundColor: 'rgba(255, 255, 255, 0.92)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: 'var(--toca-shadow-xs)',
          }}
        >
          <Heart
            size={18}
            color={isFavorite ? 'var(--toca-error)' : 'var(--toca-text-primary)'}
            fill={isFavorite ? 'var(--toca-error)' : 'none'}
          />
        </button>
      </div>

      <div style={{ paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
        <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--toca-accent-hover)' }}>
          {event.dateLabel} · {event.category}
          {event.isFree ? ' · Gratuito' : ''}
        </span>
        <h3
          className="toca-clamp-2"
          style={{ margin: 0, fontSize: '20px', fontWeight: 800, letterSpacing: '-0.025em', lineHeight: 1.2 }}
        >
          {event.title}
        </h3>
        <span className="toca-clamp-1" style={{ fontSize: '13px', color: 'var(--toca-text-secondary)' }}>
          {event.location} · {event.timeLabel}
        </span>
      </div>
    </article>
  );
};
