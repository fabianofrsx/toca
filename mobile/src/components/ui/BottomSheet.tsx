import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  open,
  onClose,
  title,
  subtitle,
  children,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Painel inferior'}
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9100,
        backgroundColor: 'rgba(23, 33, 43, 0.48)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="toca-animate-in"
        style={{
          width: '100%',
          maxWidth: 'var(--toca-max-width)',
          maxHeight: '86dvh',
          overflowY: 'auto',
          backgroundColor: 'var(--toca-surface)',
          borderTopLeftRadius: 'var(--toca-radius-xl)',
          borderTopRightRadius: 'var(--toca-radius-xl)',
          boxShadow: 'var(--toca-shadow-lg)',
          padding: '10px 20px calc(24px + env(safe-area-inset-bottom, 0px))',
        }}
      >
        <div
          aria-hidden="true"
          style={{
            width: '40px',
            height: '4px',
            borderRadius: 'var(--toca-radius-pill)',
            backgroundColor: 'var(--toca-divider)',
            margin: '0 auto 14px',
          }}
        />
        {(title || subtitle) && (
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: '12px',
              marginBottom: '16px',
            }}
          >
            <div>
              {title && (
                <h2
                  style={{
                    margin: 0,
                    fontSize: 'var(--toca-text-lg)',
                    fontWeight: 700,
                    color: 'var(--toca-text-primary)',
                  }}
                >
                  {title}
                </h2>
              )}
              {subtitle && (
                <p
                  style={{
                    margin: '4px 0 0',
                    fontSize: 'var(--toca-text-sm)',
                    color: 'var(--toca-text-secondary)',
                  }}
                >
                  {subtitle}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                border: 'none',
                backgroundColor: 'var(--toca-surface-subtle)',
                color: 'var(--toca-text-secondary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              <X size={18} />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
};
