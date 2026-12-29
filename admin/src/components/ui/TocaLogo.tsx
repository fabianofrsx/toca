import React from 'react';

export const TocaLogo: React.FC<{
  size?: 'sm' | 'md' | 'lg';
  subtitle?: string;
  accentColor?: string;
}> = ({ size = 'md', subtitle, accentColor = 'var(--toca-accent)' }) => {
  const px = size === 'lg' ? 52 : size === 'md' ? 38 : 32;
  const fontSize = size === 'lg' ? '26px' : size === 'md' ? '18px' : '15px';

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
      <svg
        width={px}
        height={px}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        style={{
          flexShrink: 0,
          borderRadius: size === 'lg' ? '16px' : '11px',
          boxShadow: '0 4px 12px rgba(37, 99, 235, 0.22)',
        }}
      >
        <rect width="64" height="64" rx="18" fill={accentColor} />
        <path d="M16 20H46L37 29H16V20Z" fill="#FFFFFF" />
        <path d="M27 31H37V46H27V31Z" fill="#FFFFFF" />
        <path d="M39 33L48 39.5L39 46V33Z" fill="#FFD54F" />
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
        <span
          style={{
            fontSize,
            fontWeight: 800,
            letterSpacing: '-0.04em',
            lineHeight: 1.05,
            color: 'var(--toca-text-primary)',
          }}
        >
          TOCA
        </span>
        {subtitle && (
          <span
            style={{
              fontSize: '11.5px',
              fontWeight: 600,
              color: 'var(--toca-text-secondary)',
              marginTop: '2px',
            }}
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
};
