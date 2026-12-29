import React from 'react';
import { Briefcase, CalendarClock, ChevronRight, GraduationCap, Heart } from 'lucide-react';
import { Opportunity } from '../../types/domain';
import { Badge } from '../ui/Badge';

export interface OpportunityCardProps {
  opportunity: Opportunity;
  isFavorite: boolean;
  onToggleFavorite: (opportunity: Opportunity) => void;
  onOpen: (opportunity: Opportunity) => void;
}

export const OpportunityCard: React.FC<OpportunityCardProps> = ({
  opportunity,
  isFavorite,
  onToggleFavorite,
  onOpen,
}) => {
  const isCourse =
    opportunity.category === 'Cursos gratuitos' ||
    opportunity.category === 'Capacitação profissional';

  return (
    <article
      onClick={() => onOpen(opportunity)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(opportunity);
        }
      }}
      className="toca-pressable"
      style={{
        backgroundColor: 'var(--toca-surface)',
        borderRadius: 'var(--toca-radius-lg)',
        padding: '15px 16px',
        boxShadow: 'var(--toca-shadow-sm)',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        cursor: 'pointer',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          <span
            style={{
              width: '40px',
              height: '40px',
              borderRadius: 'var(--toca-radius-sm)',
              backgroundColor: isCourse ? 'var(--toca-success-soft)' : 'var(--toca-accent-soft)',
              color: isCourse ? 'var(--toca-success)' : 'var(--toca-accent)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {isCourse ? <GraduationCap size={20} /> : <Briefcase size={20} />}
          </span>
          <div style={{ minWidth: 0 }}>
            <Badge variant={isCourse ? 'success' : 'accent'}>{opportunity.category}</Badge>
            <p
              className="toca-clamp-1"
              style={{
                margin: '4px 0 0',
                fontSize: 'var(--toca-text-xs)',
                fontWeight: 600,
                color: 'var(--toca-text-secondary)',
              }}
            >
              {opportunity.organization}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(opportunity);
          }}
          aria-label={isFavorite ? 'Remover oportunidade dos favoritos' : 'Salvar oportunidade nos favoritos'}
          aria-pressed={isFavorite}
          style={{
            width: '34px',
            height: '34px',
            borderRadius: '50%',
            border: 'none',
            backgroundColor: 'var(--toca-surface-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          <Heart
            size={16}
            color={isFavorite ? 'var(--toca-error)' : 'var(--toca-text-secondary)'}
            fill={isFavorite ? 'var(--toca-error)' : 'none'}
          />
        </button>
      </div>

      <h3
        className="toca-clamp-2"
        style={{
          margin: 0,
          fontSize: 'var(--toca-text-md)',
          fontWeight: 700,
          color: 'var(--toca-text-primary)',
          lineHeight: 1.32,
          letterSpacing: '-0.015em',
        }}
      >
        {opportunity.title}
      </h3>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          paddingTop: '6px',
          borderTop: '1px solid var(--toca-divider)',
          fontSize: 'var(--toca-text-xs)',
          color: 'var(--toca-text-secondary)',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
          <CalendarClock size={13} color="var(--toca-accent)" aria-hidden="true" />
          Inscrições até <strong style={{ color: 'var(--toca-text-primary)' }}>{opportunity.deadlineLabel}</strong>
        </span>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '2px',
            color: 'var(--toca-accent)',
            fontWeight: 600,
          }}
        >
          Detalhes
          <ChevronRight size={14} aria-hidden="true" />
        </span>
      </div>
    </article>
  );
};
