import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Landmark, ShieldCheck, Store } from 'lucide-react';
import { useAdminAuth } from '../hooks/useAdminAuth';
import { PortalType } from '../types/admin';
import { Badge, Button, Card, FeedbackBanner, Field, inputStyle } from '../components/ui/AdminUI';
import { TocaLogo } from '../components/ui/TocaLogo';
import { DEMO_ENABLED } from '../services/demoFlag';

const PORTALS: {
  id: PortalType;
  label: string;
  subtitle: string;
  demoEmail: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'master',
    label: 'FRSX Master',
    subtitle: 'Gestão multi-tenant, planos e identidade',
    demoEmail: 'master@frsx.com.br',
    icon: <ShieldCheck size={19} />,
  },
  {
    id: 'prefeitura',
    label: 'Prefeitura',
    subtitle: 'Comunicados, eventos, secretarias e moderação',
    demoEmail: 'prefeitura@uniao.demo.local',
    icon: <Landmark size={19} />,
  },
  {
    id: 'comerciante',
    label: 'Comerciante',
    subtitle: 'Empresa, ofertas locais e campanhas',
    demoEmail: 'comerciante@uniao.demo.local',
    icon: <Store size={19} />,
  },
];

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { loginWithApi, loginDemoPreview } = useAdminAuth();

  const [portal, setPortal] = useState<PortalType>('master');
  const [email, setEmail] = useState(DEMO_ENABLED ? 'master@frsx.com.br' : '');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSelectPortal = (next: PortalType) => {
    setPortal(next);
    const preset = PORTALS.find((p) => p.id === next);
    if (preset && DEMO_ENABLED) setEmail(preset.demoEmail);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await loginWithApi(email, password, portal);
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'Falha ao autenticar na API.');
      return;
    }
    navigate(`/${res.portal || portal}`);
  };

  const handleDemoPreview = () => {
    loginDemoPreview(portal);
    navigate(`/${portal}`);
  };

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        background: 'var(--toca-bg)',
      }}
    >
      <div style={{ width: '100%', maxWidth: '470px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <TocaLogo size="lg" subtitle="Plataforma Municipal · FRSX Sistemas" />
          <div
            style={{
              background: '#FFFFFF',
              padding: '10px 18px',
              borderRadius: '14px',
              border: '1px solid var(--toca-divider)',
              boxShadow: 'var(--toca-shadow-xs)',
            }}
          >
            <img
              src={`${import.meta.env.BASE_URL}brand/prefeitura-uniao-dos-palmares.png`}
              alt="Prefeitura União dos Palmares — Tocando pra Frente"
              style={{ height: '42px', width: 'auto', display: 'block', objectFit: 'contain' }}
            />
          </div>
          <h1 style={{ margin: 0, fontSize: '18px', fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--toca-text-secondary)' }}>
            Painéis Administrativos
          </h1>
        </div>

        <Card>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }} role="tablist" aria-label="Escolher painel">
            {PORTALS.map((p) => {
              const active = portal === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectPortal(p.id)}
                  style={{
                    padding: '10px 8px',
                    borderRadius: '12px',
                    border: active ? '2px solid var(--toca-accent)' : '1px solid var(--toca-divider)',
                    background: active ? 'var(--toca-accent-soft)' : 'var(--toca-bg)',
                    color: active ? 'var(--toca-accent)' : 'var(--toca-text-primary)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {p.icon}
                  <span>{p.label}</span>
                </button>
              );
            })}
          </div>

          <p style={{ margin: 0, fontSize: '13px', color: 'var(--toca-text-secondary)', textAlign: 'center' }}>
            {PORTALS.find((p) => p.id === portal)?.subtitle}
          </p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <Field label="E-mail">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={inputStyle}
                placeholder="usuario@municipio.gov.br"
              />
            </Field>
            <Field label="Senha">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={inputStyle}
                placeholder="Digite sua senha"
              />
            </Field>

            {error && <FeedbackBanner message={error} tone="error" />}

            <Button type="submit" disabled={loading}>
              {loading ? 'Autenticando...' : 'Entrar'}
            </Button>
          </form>

          {DEMO_ENABLED && (
            <div style={{ borderTop: '1px solid var(--toca-divider)', paddingTop: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '12px', color: 'var(--toca-text-secondary)' }}>
                  Sem backend local ligado agora?
                </span>
                <Badge tone="warning">Demo Local</Badge>
              </div>
              <Button variant="secondary" onClick={handleDemoPreview}>
                Abrir Prévia Demonstrativa ({PORTALS.find((p) => p.id === portal)?.label})
              </Button>
            </div>
          )}
        </Card>
      </div>
    </main>
  );
};
