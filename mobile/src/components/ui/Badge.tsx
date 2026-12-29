import React from 'react';

export type BadgeVariant =
  | 'default'
  | 'accent'
  | 'success'
  | 'warning'
  | 'error'
  | 'civic'
  | 'sponsored'
  | 'demo';

const badgeStyles: Record<BadgeVariant, React.CSSProperties> = {
  default: {
    backgroundColor: 'var(--toca-surface-subtle)',
    color: 'var(--toca-text-secondary)',
  },
  accent: {
    backgroundColor: 'var(--toca-accent-soft)',
    color: 'var(--toca-accent)',
  },
  success: {
    backgroundColor: 'var(--toca-success-soft)',
    color: 'var(--toca-success)',
  },
  warning: {
    backgroundColor: 'var(--toca-warning-soft)',
    color: '#B45309',
  },
  error: {
    backgroundColor: 'var(--toca-error-soft)',
    color: 'var(--toca-error)',
  },
  civic: {
    backgroundColor: 'var(--toca-civic-badge-bg)',
    color: 'var(--toca-civic-text)',
  },
  sponsored: {
    backgroundColor: 'var(--toca-sponsored-bg)',
    color: 'var(--toca-sponsored-text)',
  },
  demo: {
    backgroundColor: 'rgba(23, 33, 43, 0.08)',
    color: 'var(--toca-text-secondary)',
  },
};

export interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  icon?: React.ReactNode;
  style?: React.CSSProperties;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  icon,
  style,
}) => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
      padding: '3px 9px',
      borderRadius: 'var(--toca-radius-pill)',
      fontSize: '11.5px',
      fontWeight: 600,
      lineHeight: 1.35,
      letterSpacing: '0.01em',
      whiteSpace: 'nowrap',
      ...badgeStyles[variant],
      ...style,
    }}
  >
    {icon && <span style={{ display: 'inline-flex' }}>{icon}</span>}
    {children}
  </span>
);
