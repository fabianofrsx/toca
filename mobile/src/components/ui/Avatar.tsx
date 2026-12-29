import React from 'react';

export interface AvatarProps {
  name?: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  badgeDot?: boolean;
}

const sizeMap = {
  sm: 34,
  md: 42,
  lg: 56,
};

function getInitials(name?: string): string {
  if (!name) return 'C';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const Avatar: React.FC<AvatarProps> = ({
  name = 'Cidadão',
  src,
  size = 'md',
  onClick,
  badgeDot = false,
}) => {
  const px = sizeMap[size];
  const content = (
    <span
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: `${px}px`,
        height: `${px}px`,
        borderRadius: '50%',
        backgroundColor: 'var(--toca-accent-soft)',
        color: 'var(--toca-accent)',
        fontWeight: 700,
        fontSize: size === 'lg' ? '18px' : size === 'md' ? '14px' : '12px',
        overflow: 'hidden',
        border: '1.5px solid var(--toca-accent-border)',
        flexShrink: 0,
      }}
    >
      {src ? (
        <img
          src={src}
          alt={name}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      ) : (
        getInitials(name)
      )}
      {badgeDot && (
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 1,
            right: 1,
            width: '9px',
            height: '9px',
            borderRadius: '50%',
            backgroundColor: 'var(--toca-success)',
            border: '2px solid var(--toca-surface)',
          }}
        />
      )}
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={`Abrir perfil de ${name}`}
        className="toca-pressable"
        style={{
          background: 'transparent',
          border: 'none',
          padding: 0,
          cursor: 'pointer',
          display: 'inline-flex',
        }}
      >
        {content}
      </button>
    );
  }

  return content;
};
