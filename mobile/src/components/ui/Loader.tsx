import React from 'react';

export interface LoaderProps {
  label?: string;
  size?: number;
}

export const Loader: React.FC<LoaderProps> = ({ label = 'Carregando...', size = 28 }) => (
  <div
    role="status"
    aria-live="polite"
    style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '12px',
      padding: '32px 16px',
    }}
  >
    <span
      aria-hidden="true"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '50%',
        border: '3px solid var(--toca-accent-soft)',
        borderTopColor: 'var(--toca-accent)',
        animation: 'tocaSpin 720ms linear infinite',
      }}
    />
    {label && (
      <span
        style={{
          fontSize: 'var(--toca-text-sm)',
          color: 'var(--toca-text-secondary)',
          fontWeight: 500,
        }}
      >
        {label}
      </span>
    )}
  </div>
);
