import React from 'react';
import { ChevronRight } from 'lucide-react';

export interface MenuItemProps {
  icon?: React.ReactNode;
  label: string;
  description?: string;
  trailing?: React.ReactNode;
  danger?: boolean;
  onClick?: () => void;
}

export const MenuItem: React.FC<MenuItemProps> = ({
  icon,
  label,
  description,
  trailing,
  danger = false,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    className="toca-pressable"
    style={{
      width: '100%',
      display: 'flex',
      alignItems: 'center',
      gap: '14px',
      padding: '14px 16px',
      backgroundColor: 'transparent',
      border: 'none',
      textAlign: 'left',
      cursor: 'pointer',
      color: danger ? 'var(--toca-error)' : 'var(--toca-text-primary)',
    }}
  >
    {icon && (
      <span
        style={{
          width: '38px',
          height: '38px',
          borderRadius: 'var(--toca-radius-sm)',
          backgroundColor: danger ? 'var(--toca-error-soft)' : 'var(--toca-surface-subtle)',
          color: danger ? 'var(--toca-error)' : 'var(--toca-accent)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        {icon}
      </span>
    )}
    <span style={{ flex: 1, minWidth: 0 }}>
      <span
        style={{
          display: 'block',
          fontSize: 'var(--toca-text-base)',
          fontWeight: 600,
          lineHeight: 1.3,
        }}
      >
        {label}
      </span>
      {description && (
        <span
          style={{
            display: 'block',
            fontSize: 'var(--toca-text-xs)',
            color: 'var(--toca-text-secondary)',
            marginTop: '2px',
          }}
        >
          {description}
        </span>
      )}
    </span>
    {trailing ?? <ChevronRight size={18} color="var(--toca-text-muted)" aria-hidden="true" />}
  </button>
);

export const MenuList: React.FC<{ children: React.ReactNode; title?: string }> = ({
  children,
  title,
}) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
    {title && (
      <span
        style={{
          fontSize: 'var(--toca-text-xs)',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          color: 'var(--toca-text-secondary)',
          paddingLeft: '4px',
        }}
      >
        {title}
      </span>
    )}
    <div
      style={{
        backgroundColor: 'var(--toca-surface)',
        borderRadius: 'var(--toca-radius-lg)',
        boxShadow: 'var(--toca-shadow-sm)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {React.Children.map(children, (child, index) => (
        <div
          style={{
            borderTop: index > 0 ? '1px solid var(--toca-divider)' : 'none',
          }}
        >
          {child}
        </div>
      ))}
    </div>
  </div>
);
