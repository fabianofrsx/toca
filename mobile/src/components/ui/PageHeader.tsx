import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useHistory } from 'react-router-dom';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  rightElement?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  showBack = false,
  onBack,
  rightElement,
}) => {
  const history = useHistory();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (history.length > 1) {
      history.goBack();
    } else {
      history.replace('/tabs/inicio');
    }
  };

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 30,
        backgroundColor: 'rgba(250, 249, 248, 0.92)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        padding: showBack ? '14px 16px 12px' : '24px 16px 14px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
      }}
    >
      {showBack && (
        <button
          type="button"
          onClick={handleBack}
          aria-label="Voltar"
          className="toca-pressable"
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            border: '1px solid var(--toca-divider)',
            backgroundColor: 'var(--toca-surface)',
            color: 'var(--toca-text-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
            boxShadow: 'var(--toca-shadow-xs)',
          }}
        >
          <ArrowLeft size={19} />
        </button>
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <h1
          className="toca-clamp-2"
          style={{
            margin: 0,
            fontSize: showBack ? 'var(--toca-text-xl)' : '34px',
            fontWeight: 800,
            letterSpacing: '-0.04em',
            color: 'var(--toca-text-primary)',
            lineHeight: 1.2,
          }}
        >
          {title}
        </h1>
        {subtitle && (
          <p
            className="toca-clamp-2"
            style={{
              margin: '2px 0 0',
              fontSize: 'var(--toca-text-xs)',
              color: 'var(--toca-text-secondary)',
            }}
          >
            {subtitle}
          </p>
        )}
      </div>
      {rightElement && <div style={{ flexShrink: 0 }}>{rightElement}</div>}
    </header>
  );
};
