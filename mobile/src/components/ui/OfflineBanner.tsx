import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export const OfflineBanner: React.FC = () => {
  const online = useOnlineStatus();
  if (online) return null;

  return (
    <div
      role="alert"
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 80,
        backgroundColor: 'var(--toca-warning-soft)',
        color: '#92400E',
        borderBottom: '1px solid #FDE68A',
        padding: '10px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        fontSize: 'var(--toca-text-xs)',
        fontWeight: 600,
      }}
    >
      <WifiOff size={15} aria-hidden="true" />
      <span>Sem conexão com a internet. Exibindo dados salvos no dispositivo.</span>
    </div>
  );
};
