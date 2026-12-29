import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

export type ToastVariant = 'success' | 'error' | 'info' | 'warning';

export interface ToastMessage {
  id: string;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant, durationMs?: number) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const iconByVariant: Record<ToastVariant, React.ReactNode> = {
  success: <CheckCircle2 size={18} color="var(--toca-success)" aria-hidden="true" />,
  error: <AlertCircle size={18} color="var(--toca-error)" aria-hidden="true" />,
  warning: <AlertTriangle size={18} color="var(--toca-warning)" aria-hidden="true" />,
  info: <Info size={18} color="var(--toca-accent)" aria-hidden="true" />,
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, variant: ToastVariant = 'info', durationMs = 2800) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, durationMs);
    },
    []
  );

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        style={{
          position: 'fixed',
          left: '50%',
          bottom: 'calc(var(--toca-tabbar-height) + 16px)',
          transform: 'translateX(-50%)',
          width: 'min(calc(100% - 32px), 440px)',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          zIndex: 9999,
          pointerEvents: 'none',
        }}
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className="toca-animate-in"
            style={{
              pointerEvents: 'auto',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '12px 14px',
              borderRadius: 'var(--toca-radius-md)',
              backgroundColor: 'var(--toca-text-primary)',
              color: '#FFFFFF',
              boxShadow: 'var(--toca-shadow-lg)',
              fontSize: 'var(--toca-text-sm)',
              fontWeight: 500,
            }}
          >
            <span style={{ display: 'flex', flexShrink: 0 }}>
              {iconByVariant[toast.variant]}
            </span>
            <span style={{ flex: 1 }}>{toast.message}</span>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Fechar aviso"
              style={{
                background: 'transparent',
                border: 'none',
                color: 'rgba(255,255,255,0.72)',
                display: 'flex',
                padding: '4px',
                cursor: 'pointer',
              }}
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}
