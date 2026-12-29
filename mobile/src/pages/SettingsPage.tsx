import React, { useState } from 'react';
import { useHistory } from 'react-router-dom';
import { Bell, Palette, Phone, RotateCcw, Trash2, User } from 'lucide-react';
import { Button, ConfirmDialog, InputField, useToast } from '../components/ui';
import { PageHeader } from '../components/ui/PageHeader';
import { NotificationPreferences, useAuth } from '../hooks/useAuth';
import { useTenantTheme } from '../theme/TenantThemeContext';
import { ONBOARDING_STORAGE_KEY } from './OnboardingPage';

const WHITE_LABEL_PRESETS = [
  { label: 'Laranja Palmares (Oficial)', hex: '#F4511E' },
  { label: 'Vinho Serra da Barriga', hex: '#420E00' },
  { label: 'Verde Palmares', hex: '#15803D' },
  { label: 'Azul Municipal', hex: '#2563EB' },
];

const PREF_ROWS: {
  key: keyof NotificationPreferences;
  label: string;
  description: string;
}[] = [
  {
    key: 'official',
    label: 'Comunicados importantes',
    description: 'Avisos oficiais da prefeitura e serviços públicos',
  },
  {
    key: 'events',
    label: 'Novos eventos',
    description: 'Programações culturais, esportivas e comunitárias',
  },
  {
    key: 'opportunities',
    label: 'Oportunidades',
    description: 'Vagas de emprego, cursos gratuitos e capacitações',
  },
  {
    key: 'updates',
    label: 'Atualizações de interesse',
    description: 'Novidades sobre locais salvos e destaques da cidade',
  },
];

export const SettingsPage: React.FC = () => {
  const history = useHistory();
  const { user, isAuthenticated, notificationPrefs, updateProfile, updateNotificationPrefs, deleteAccount } =
    useAuth();
  const { municipality, setAccentOverride } = useTenantTheme();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const res = updateProfile({ name, phone });
    if (!res.ok) {
      showToast(res.error || 'Verifique os dados informados', 'error');
      return;
    }
    showToast('Dados do perfil atualizados', 'success');
  };

  return (
    <div className="toca-app-shell" style={{ paddingBottom: '44px' }}>
      <PageHeader title="Configurações" subtitle="Perfil, notificações e preferências" showBack />

      <div className="toca-container" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        {/* Profile Edit */}
        {isAuthenticated && user && (
          <form
            onSubmit={handleSaveProfile}
            style={{
              backgroundColor: 'var(--toca-surface)',
              borderRadius: 'var(--toca-radius-xl)',
              padding: '18px',
              boxShadow: 'var(--toca-shadow-sm)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <h2 style={{ margin: 0, fontSize: 'var(--toca-text-md)', fontWeight: 700 }}>
              Editar perfil
            </h2>
            <InputField
              label="Nome"
              value={name}
              onChange={(e) => setName(e.target.value)}
              leftIcon={<User size={16} />}
              required
            />
            <InputField
              label="Telefone (opcional)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              leftIcon={<Phone size={16} />}
              placeholder="(82) 99999-0000"
            />
            <Button type="submit" variant="primary" size="md">
              Salvar alterações
            </Button>
          </form>
        )}

        {/* Notification Preferences by Category (Spec 4.8) */}
        <section
          aria-label="Preferências de notificações"
          style={{
            backgroundColor: 'var(--toca-surface)',
            borderRadius: 'var(--toca-radius-xl)',
            padding: '18px',
            boxShadow: 'var(--toca-shadow-sm)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Bell size={18} color="var(--toca-accent)" />
            <h2 style={{ margin: 0, fontSize: 'var(--toca-text-md)', fontWeight: 700 }}>
              Preferências de notificações
            </h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {PREF_ROWS.map((row) => {
              const checked = notificationPrefs[row.key];
              return (
                <label
                  key={row.key}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    cursor: 'pointer',
                  }}
                >
                  <div>
                    <span style={{ display: 'block', fontSize: 'var(--toca-text-sm)', fontWeight: 600 }}>
                      {row.label}
                    </span>
                    <span style={{ display: 'block', fontSize: 'var(--toca-text-xs)', color: 'var(--toca-text-secondary)' }}>
                      {row.description}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    role="switch"
                    aria-checked={checked}
                    checked={checked}
                    onChange={(e) => {
                      updateNotificationPrefs({ [row.key]: e.target.checked });
                      showToast(
                        `${row.label}: ${e.target.checked ? 'ativado' : 'desativado'}`,
                        'info'
                      );
                    }}
                    style={{ width: '20px', height: '20px', accentColor: 'var(--toca-accent)', flexShrink: 0 }}
                  />
                </label>
              );
            })}
          </div>
        </section>

        {/* White-label Preview */}
        <section
          aria-label="Identidade white-label"
          style={{
            backgroundColor: 'var(--toca-surface)',
            borderRadius: 'var(--toca-radius-xl)',
            padding: '18px',
            boxShadow: 'var(--toca-shadow-sm)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Palette size={18} color="var(--toca-accent)" />
            <h2 style={{ margin: 0, fontSize: 'var(--toca-text-md)', fontWeight: 700 }}>
              Identidade visual ({municipality.name})
            </h2>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {WHITE_LABEL_PRESETS.map((preset) => {
              const active = municipality.primaryColor.toLowerCase() === preset.hex.toLowerCase();
              return (
                <button
                  key={preset.hex}
                  type="button"
                  onClick={() => {
                    setAccentOverride(preset.hex);
                    showToast(`Cor aplicada: ${preset.label}`, 'success');
                  }}
                  className="toca-pressable"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    padding: '8px 12px',
                    borderRadius: 'var(--toca-radius-pill)',
                    border: active ? `2px solid ${preset.hex}` : '1px solid var(--toca-divider)',
                    backgroundColor: 'var(--toca-bg)',
                    fontSize: '12px',
                    fontWeight: active ? 700 : 500,
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: preset.hex }} />
                  {preset.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* App actions & LGPD Account Deletion */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <Button
            variant="tertiary"
            fullWidth
            leftIcon={<RotateCcw size={16} />}
            onClick={() => {
              window.localStorage.removeItem(ONBOARDING_STORAGE_KEY);
              history.push('/onboarding');
            }}
          >
            Rever telas de boas-vindas
          </Button>

          {isAuthenticated && (
            <Button
              variant="danger"
              fullWidth
              leftIcon={<Trash2 size={16} />}
              onClick={() => setShowDeleteDialog(true)}
            >
              Excluir minha conta (LGPD)
            </Button>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={showDeleteDialog}
        title="Excluir conta permanentemente?"
        description="Seus dados cadastrais serão removidos conforme a LGPD. Você ainda poderá explorar o aplicativo livremente no modo visitante."
        confirmLabel="Excluir conta"
        destructive
        onCancel={() => setShowDeleteDialog(false)}
        onConfirm={() => {
          deleteAccount();
          setShowDeleteDialog(false);
          showToast('Conta excluída com sucesso', 'info');
          history.replace('/tabs/perfil');
        }}
      />
    </div>
  );
};
