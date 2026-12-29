import React from 'react';

export interface ChipProps {
  label: string;
  active?: boolean;
  icon?: React.ReactNode;
  onClick?: () => void;
}

export const Chip: React.FC<ChipProps> = ({ label, active = false, icon, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className="toca-pressable"
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      minHeight: '42px',
      padding: '0 18px',
      borderRadius: 'var(--toca-radius-pill)',
      border: 'none',
      backgroundColor: active ? 'var(--toca-text-primary)' : 'var(--toca-surface-subtle)',
      color: active ? '#FFFFFF' : 'var(--toca-text-primary)',
      fontSize: 'var(--toca-text-sm)',
      fontWeight: 600,
      whiteSpace: 'nowrap',
      flexShrink: 0,
      cursor: 'pointer',
    }}
  >
    {icon && <span style={{ display: 'inline-flex' }}>{icon}</span>}
    <span>{label}</span>
  </button>
);

export const ChipGroup: React.FC<{ children: React.ReactNode; ariaLabel?: string }> = ({
  children,
  ariaLabel = 'Filtros de categoria',
}) => (
  <div
    role="group"
    aria-label={ariaLabel}
    className="toca-hscroll"
    style={{ gap: '8px', paddingTop: '2px', paddingBottom: '6px' }}
  >
    {children}
  </div>
);
