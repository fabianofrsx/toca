import React from 'react';
import { ChevronRight } from 'lucide-react';

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  badge?: React.ReactNode;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  actionLabel = 'Ver tudo',
  onAction,
  badge,
}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      gap: '12px',
      padding: '0 var(--toca-space-4)',
      marginBottom: '12px',
    }}
  >
    <div style={{ minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        <h2
          style={{
            margin: 0,
            fontSize: '21px',
            fontWeight: 800,
            letterSpacing: '-0.03em',
            color: 'var(--toca-text-primary)',
            lineHeight: 1.25,
          }}
        >
          {title}
        </h2>
        {badge}
      </div>
      {subtitle && (
        <p
          style={{
            margin: '3px 0 0',
            fontSize: 'var(--toca-text-xs)',
            color: 'var(--toca-text-secondary)',
          }}
        >
          {subtitle}
        </p>
      )}
    </div>
    {onAction && (
      <button
        type="button"
        onClick={onAction}
        className="toca-pressable"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '2px',
          background: 'transparent',
          border: 'none',
          color: 'var(--toca-accent)',
          fontSize: 'var(--toca-text-sm)',
          fontWeight: 600,
          padding: '4px 0',
          cursor: 'pointer',
          flexShrink: 0,
        }}
      >
        <span>{actionLabel}</span>
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    )}
  </div>
);
