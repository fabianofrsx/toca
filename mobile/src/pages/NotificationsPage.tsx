import React, { useState } from 'react';
import { useHistory } from 'react-router-dom';
import { Bell, CheckCheck, SlidersHorizontal } from 'lucide-react';
import { Badge, Button, useToast } from '../components/ui';
import { PageHeader } from '../components/ui/PageHeader';
import { useCatalog } from '../hooks/useCatalog';
import { NotificationItem } from '../types/domain';

const categoryLabels: Record<NotificationItem['category'], { label: string; variant: 'civic' | 'accent' | 'success' | 'default' }> = {
  official: { label: 'Prefeitura', variant: 'civic' },
  event: { label: 'Evento', variant: 'accent' },
  opportunity: { label: 'Oportunidade', variant: 'success' },
  update: { label: 'Atualização', variant: 'default' },
};

export const NotificationsPage: React.FC = () => {
  const history = useHistory();
  const { showToast } = useToast();
  const { notifications } = useCatalog();
  const [items, setItems] = useState<NotificationItem[]>(notifications);

  const markAllRead = () => {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('Todas as notificações foram marcadas como lidas', 'success');
  };

  return (
    <div className="toca-app-shell" style={{ paddingBottom: '36px' }}>
      <PageHeader
        title="Notificações"
        subtitle="Avisos importantes da sua cidade"
        showBack
        rightElement={
          <div style={{ display: 'flex', gap: '6px' }}>
            <Button
              variant="tertiary"
              size="sm"
              aria-label="Configurar preferências de notificação"
              leftIcon={<SlidersHorizontal size={15} />}
              onClick={() => history.push('/configuracoes')}
            >
              Preferências
            </Button>
            <Button variant="tertiary" size="sm" leftIcon={<CheckCheck size={15} />} onClick={markAllRead}>
              Ler tudo
            </Button>
          </div>
        }
      />

      <div className="toca-container" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {items.map((item) => {
          const badge = categoryLabels[item.category];
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setItems((prev) =>
                  prev.map((n) => (n.id === item.id ? { ...n, read: true } : n))
                );
                if (item.destinationPath) {
                  history.push(item.destinationPath);
                }
              }}
              className="toca-pressable"
              style={{
                width: '100%',
                textAlign: 'left',
                padding: '15px',
                borderRadius: 'var(--toca-radius-lg)',
                border: item.read ? '1px solid var(--toca-divider)' : '1.5px solid var(--toca-accent-border)',
                backgroundColor: item.read ? 'var(--toca-surface)' : 'var(--toca-accent-soft)',
                display: 'flex',
                gap: '12px',
                alignItems: 'flex-start',
                cursor: 'pointer',
              }}
            >
              <span
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '12px',
                  backgroundColor: 'var(--toca-surface)',
                  color: 'var(--toca-accent)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Bell size={18} />
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '4px' }}>
                  <Badge variant={badge.variant}>{badge.label}</Badge>
                  <span style={{ fontSize: '11.5px', color: 'var(--toca-text-muted)' }}>
                    {item.createdAtLabel}
                  </span>
                </div>
                <h3 style={{ margin: 0, fontSize: 'var(--toca-text-base)', fontWeight: 700, color: 'var(--toca-text-primary)' }}>
                  {item.title}
                </h3>
                <p style={{ margin: '4px 0 0', fontSize: 'var(--toca-text-xs)', color: 'var(--toca-text-secondary)', lineHeight: 1.45 }}>
                  {item.body}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
