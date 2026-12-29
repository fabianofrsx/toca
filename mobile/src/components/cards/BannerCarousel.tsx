import React, { useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { BannerItem } from '../../types/domain';
import { Badge } from '../ui/Badge';

export interface BannerCarouselProps {
  banners: BannerItem[];
  onSelectBanner: (banner: BannerItem) => void;
}

export const BannerCarousel: React.FC<BannerCarouselProps> = ({
  banners,
  onSelectBanner,
}) => {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  if (banners.length === 0) return null;

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el || el.clientWidth === 0) return;
    const cardWidth = el.clientWidth - 28;
    const idx = Math.round(el.scrollLeft / Math.max(cardWidth, 1));
    setActiveIndex(Math.max(0, Math.min(banners.length - 1, idx)));
  };

  return (
    <section aria-label="Destaques da cidade">
      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        className="toca-hscroll"
        style={{
          scrollSnapType: 'x mandatory',
          gap: '12px',
        }}
      >
        {banners.map((banner) => (
          <button
            key={banner.id}
            type="button"
            onClick={() => onSelectBanner(banner)}
            className="toca-pressable"
            style={{
              position: 'relative',
              flex: '0 0 calc(100% - 28px)',
              maxWidth: '420px',
              height: '196px',
              scrollSnapAlign: 'start',
              borderRadius: 'var(--toca-radius-xl)',
              overflow: 'hidden',
              border: 'none',
              padding: 0,
              textAlign: 'left',
              cursor: 'pointer',
              backgroundColor: '#17212B',
              boxShadow: 'var(--toca-shadow-md)',
            }}
          >
            <img
              src={banner.imageUrl}
              alt={banner.imageAlt}
              loading="eager"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(180deg, rgba(16, 24, 34, 0.12) 0%, rgba(16, 24, 34, 0.35) 48%, rgba(16, 24, 34, 0.86) 100%)',
              }}
            />
            <div
              style={{
                position: 'relative',
                zIndex: 1,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '14px 16px 16px',
                color: '#FFFFFF',
              }}
            >
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                {banner.isSponsored && <Badge variant="sponsored">Patrocinado</Badge>}
                {!banner.isSponsored && banner.destinationType === 'post' && (
                  <Badge variant="civic">Prefeitura</Badge>
                )}
              </div>
              <div>
                <h3
                  className="toca-clamp-2"
                  style={{
                    margin: 0,
                    fontSize: 'var(--toca-text-lg)',
                    fontWeight: 700,
                    lineHeight: 1.24,
                    letterSpacing: '-0.02em',
                    color: '#FFFFFF',
                  }}
                >
                  {banner.title}
                </h3>
                {banner.subtitle && (
                  <p
                    className="toca-clamp-1"
                    style={{
                      margin: '4px 0 0',
                      fontSize: 'var(--toca-text-xs)',
                      color: 'rgba(255, 255, 255, 0.86)',
                    }}
                  >
                    {banner.subtitle}
                  </p>
                )}
                <span
                  style={{
                    marginTop: '10px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    borderRadius: 'var(--toca-radius-pill)',
                    backgroundColor: 'rgba(255, 255, 255, 0.94)',
                    color: 'var(--toca-text-primary)',
                    fontSize: '12.5px',
                    fontWeight: 700,
                  }}
                >
                  <span>{banner.ctaLabel}</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>

      {banners.length > 1 && (
        <div
          aria-label="Indicador de banner"
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '6px',
            marginTop: '10px',
          }}
        >
          {banners.map((banner, idx) => (
            <span
              key={banner.id}
              style={{
                width: idx === activeIndex ? '20px' : '6px',
                height: '6px',
                borderRadius: 'var(--toca-radius-pill)',
                backgroundColor:
                  idx === activeIndex ? 'var(--toca-accent)' : 'var(--toca-divider)',
                transition: 'width var(--toca-duration-base) var(--toca-ease), background-color var(--toca-duration-base)',
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
};
