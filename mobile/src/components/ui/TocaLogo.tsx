import React from 'react';

export interface TocaLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  subtitle?: string;
  inverted?: boolean;
}

const iconPixels = {
  sm: 36,
  md: 42,
  lg: 68,
};

export const TocaLogo: React.FC<TocaLogoProps> = ({
  size = 'md',
  showWordmark = true,
  subtitle,
  inverted = false,
}) => {
  const px = iconPixels[size];
  const wordSize = size === 'lg' ? '30px' : size === 'md' ? '20px' : '17px';

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: size === 'lg' ? '14px' : '10px' }}>
      <svg
        width={px}
        height={px}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        style={{
          flexShrink: 0,
          borderRadius: size === 'lg' ? '20px' : '13px',
          boxShadow: inverted
            ? '0 8px 24px rgba(0, 0, 0, 0.22)'
            : '0 4px 14px rgba(244, 81, 30, 0.26)',
        }}
      >
        <rect
          width="64"
          height="64"
          rx="18"
          fill={inverted ? 'rgba(255,255,255,0.18)' : 'var(--toca-accent)'}
        />
        {inverted && (
          <rect
            x="1.5"
            y="1.5"
            width="61"
            height="61"
            rx="16.5"
            stroke="rgba(255,255,255,0.34)"
            strokeWidth="2"
          />
        )}
        {/* Stylized forward-motion "T" & directional arrow emblem ("Toca pra frente!") */}
        <path d="M16 20H46L37 29H16V20Z" fill="#FFFFFF" />
        <path d="M27 31H37V46H27V31Z" fill="#FFFFFF" />
        <path d="M39 33L48 39.5L39 46V33Z" fill="#FFD54F" />
      </svg>

      {showWordmark && (
        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <span
            style={{
              fontSize: wordSize,
              fontWeight: 800,
              letterSpacing: '-0.04em',
              lineHeight: 1,
              color: inverted ? '#FFFFFF' : 'var(--toca-text-primary)',
            }}
          >
            TOCA
          </span>
          {subtitle && (
            <span
              className="toca-clamp-1"
              style={{
                marginTop: '3px',
                fontSize: size === 'lg' ? '13.5px' : '11.5px',
                fontWeight: 600,
                color: inverted ? 'rgba(255, 255, 255, 0.88)' : 'var(--toca-text-secondary)',
                lineHeight: 1.2,
              }}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
