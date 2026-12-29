import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Palette, Plus, Sliders } from 'lucide-react';
import { useAdminAuth } from '../../hooks/useAdminAuth';
import { apiRequest, extractList } from '../../services/api';
import { DEMO_MUNICIPALITIES } from '../../services/demoState';
import { MunicipalityRecord } from '../../types/admin';
import {
  Badge,
  Button,
  Card,
  FeedbackBanner,
  Field,
  PageTitle,
  StatusBadge,
  inputStyle,
} from '../../components/ui/AdminUI';

const ALL_MODULES = [
  { key: 'explore', label: 'Explorar & Comércios' },
  { key: 'events', label: 'Eventos' },
  { key: 'offers', label: 'Ofertas Locais' },
  { key: 'opportunities', label: 'Oportunidades (Vagas/Cursos)' },
  { key: 'official_posts', label: 'Comunicados da Prefeitura' },
  { key: 'tourism', label: 'Turismo' },
  { key: 'notifications', label: 'Notificações Push (FCM)' },
  { key: 'advertising', label: 'Publicidade Controlada' },
];

export const MasterMunicipalitiesList: React.FC<{
  municipalities: MunicipalityRecord[];
  onToggleActive: (id: string) => void;
}> = ({ municipalities, onToggleActive }) => {
  const navigate = useNavigate();
  return (
    <>
      <PageTitle
        title="Municípios"
        subtitle="Gerencie tenants white-label, planos ativos e status de operação"
        actions={
          <Button onClick={() => navigate('/master/municipios/novo')}>
            <Plus size={16} /> Novo município
          </Button>
        }
      />

      <Card>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Município</th>
                <th>Slug</th>
                <th>Cor</th>
                <th>Plano</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {municipalities.map((m) => (
                <tr key={m.id}>
                  <td>
                    <strong>{m.name} — {m.state}</strong>
                    {m.is_demo && <span style={{ marginLeft: '8px' }}><Badge>Demo</Badge></span>}
                  </td>
                  <td><code>{m.slug}</code></td>
                  <td>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ width: '16px', height: '16px', borderRadius: '50%', background: m.primary_color }} />
                      <code>{m.primary_color}</code>
                    </span>
                  </td>
                  <td>{m.plan_name || 'Personalizado'}</td>
                  <td><StatusBadge status={m.active ? 'active' : 'inactive'} /></td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <Button size="sm" variant="tertiary" onClick={() => navigate(`/master/municipios/${m.id}/editar`)}>
                        Editar
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => navigate('/master/identidade')}>
                        <Palette size={14} /> Visual
                      </Button>
                      <Button size="sm" variant="tertiary" onClick={() => onToggleActive(m.id)}>
                        {m.active ? 'Suspender' : 'Ativar'}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
};

export const MasterMunicipalityForm: React.FC<{
  mode: 'create' | 'edit';
  municipalities: MunicipalityRecord[];
  onSave: (record: MunicipalityRecord, isNew: boolean) => void;
}> = ({ mode, municipalities, onSave }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { session } = useAdminAuth();

  const existing = mode === 'edit' ? municipalities.find((m) => m.id === id) : undefined;

  const [name, setName] = useState(existing?.name || '');
  const [slug, setSlug] = useState(existing?.slug || '');
  const [stateUf, setStateUf] = useState(existing?.state || 'AL');
  const [logoText, setLogoText] = useState(existing?.logo_text || 'UP');
  const [primaryColor, setPrimaryColor] = useState(existing?.primary_color || '#2563EB');
  const [secondaryColor, setSecondaryColor] = useState(existing?.secondary_color || '#16A36A');
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name,
      slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      state: stateUf.toUpperCase(),
      logo_text: logoText.toUpperCase().slice(0, 4),
      primary_color: primaryColor,
      secondary_color: secondaryColor,
      active: existing ? existing.active : true,
    };

    if (session?.mode === 'api' && session.accessToken) {
      const saved = await apiRequest<MunicipalityRecord>(
        mode === 'create'
          ? '/api/v1/master/municipalities/'
          : `/api/v1/master/municipalities/${existing?.id}/`,
        { method: mode === 'create' ? 'POST' : 'PATCH', body: payload, token: session.accessToken }
      );
      onSave(saved, mode === 'create');
    } else {
      const saved: MunicipalityRecord = {
        id: existing?.id || `mun-${Date.now()}`,
        ...payload,
        is_demo: true,
        plan_name: existing?.plan_name || 'Cidades Conectadas Pro',
        app_config: existing?.app_config || DEMO_MUNICIPALITIES[0].app_config,
      };
      onSave(saved, mode === 'create');
    }

    setFeedback(mode === 'create' ? 'Município criado com sucesso!' : 'Município atualizado!');
  };

  return (
    <>
      <PageTitle
        title={mode === 'create' ? 'Criar município' : `Editar ${existing?.name || 'município'}`}
        subtitle="Configure os dados base do tenant municipal"
      />
      <Card>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxWidth: '580px' }}>
          <Field label="Nome do município">
            <input value={name} onChange={(e) => setName(e.target.value)} required style={inputStyle} placeholder="Ex.: Penedo" />
          </Field>
          <div className="admin-grid-2">
            <Field label="Slug (identificador do app)">
              <input value={slug} onChange={(e) => setSlug(e.target.value)} required style={inputStyle} placeholder="ex: penedo-al" />
            </Field>
            <Field label="Estado (UF)">
              <input value={stateUf} onChange={(e) => setStateUf(e.target.value)} maxLength={2} required style={inputStyle} />
            </Field>
          </div>
          <div className="admin-grid-2">
            <Field label="Sigla do logotipo">
              <input value={logoText} onChange={(e) => setLogoText(e.target.value)} maxLength={4} style={inputStyle} />
            </Field>
            <Field label="Cor principal">
              <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} style={{ ...inputStyle, padding: '4px' }} />
            </Field>
          </div>
          <Field label="Cor secundária">
            <input type="color" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} style={{ ...inputStyle, padding: '4px' }} />
          </Field>
          {feedback && <FeedbackBanner message={feedback} />}
          <div style={{ display: 'flex', gap: '10px' }}>
            <Button type="submit">Salvar município</Button>
            <Button variant="tertiary" onClick={() => navigate('/master/municipios')}>Cancelar</Button>
          </div>
        </form>
      </Card>
    </>
  );
};

export const MasterWhiteLabelView: React.FC<{
  municipalities: MunicipalityRecord[];
  onUpdate: (m: MunicipalityRecord) => void;
}> = ({ municipalities, onUpdate }) => {
  const { session } = useAdminAuth();
  const [selectedId, setSelectedId] = useState(municipalities[0]?.id || '');
  const current = municipalities.find((m) => m.id === selectedId) || municipalities[0];

  const [appName, setAppName] = useState(current?.app_config?.app_name || `TOCA ${current?.name || ''}`);
  const [tagline, setTagline] = useState(current?.app_config?.tagline || 'Sua cidade em um só lugar');
  const [primaryColor, setPrimaryColor] = useState(current?.primary_color || '#2563EB');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!current) return;
    setAppName(current.app_config?.app_name || `TOCA ${current.name}`);
    setTagline(current.app_config?.tagline || 'Sua cidade em um só lugar');
    setPrimaryColor(current.primary_color);
  }, [current]);

  if (!current) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (session?.mode === 'api' && session.accessToken) {
      await apiRequest(`/api/v1/master/municipalities/${current.id}/`, {
        method: 'PATCH',
        body: { primary_color: primaryColor },
        token: session.accessToken,
      });
      await apiRequest(`/api/v1/master/municipalities/${current.id}/config/`, {
        method: 'PATCH',
        body: { app_name: appName, tagline, splash_bg_color: primaryColor },
        token: session.accessToken,
      });
    }
    onUpdate({
      ...current,
      primary_color: primaryColor,
      app_config: {
        ...(current.app_config || DEMO_MUNICIPALITIES[0].app_config!),
        app_name: appName,
        tagline,
        splash_bg_color: primaryColor,
      },
    });
    setFeedback('Identidade visual white-label salva com sucesso!');
  };

  return (
    <>
      <PageTitle
        title="Identidade visual white-label"
        subtitle="Configure nome do aplicativo, cores e visualização em tempo real para o cidadão"
      />
      <div className="admin-grid-2">
        <Card title="Configuração do aplicativo">
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <Field label="Município">
              <select value={current.id} onChange={(e) => setSelectedId(e.target.value)} style={inputStyle}>
                {municipalities.map((m) => (
                  <option key={m.id} value={m.id}>{m.name} — {m.state}</option>
                ))}
              </select>
            </Field>
            <Field label="Nome do aplicativo">
              <input value={appName} onChange={(e) => setAppName(e.target.value)} style={inputStyle} />
            </Field>
            <Field label="Subtítulo / Tagline">
              <input value={tagline} onChange={(e) => setTagline(e.target.value)} style={inputStyle} />
            </Field>
            <Field label="Cor de destaque principal">
              <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} style={{ ...inputStyle, padding: '4px' }} />
            </Field>
            {feedback && <FeedbackBanner message={feedback} />}
            <Button type="submit">Aplicar identidade visual</Button>
          </form>
        </Card>

        {/* Live Citizen App Preview */}
        <Card title="Prévia ao vivo no smartphone">
          <div
            style={{
              width: '280px',
              margin: '0 auto',
              borderRadius: '28px',
              border: '8px solid #17212B',
              overflow: 'hidden',
              background: '#F7F8FA',
              boxShadow: 'var(--toca-shadow-md)',
            }}
          >
            <div style={{ background: '#fff', padding: '16px', borderBottomLeftRadius: '18px', borderBottomRightRadius: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                <span
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '11px',
                    background: primaryColor,
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '13px',
                  }}
                >
                  {current.logo_text}
                </span>
                <div>
                  <strong style={{ display: 'block', fontSize: '14px' }}>Olá, tudo bem?</strong>
                  <span style={{ fontSize: '11px', color: '#697586' }}>{current.name} — {current.state}</span>
                </div>
              </div>
              <div style={{ padding: '8px 12px', borderRadius: '999px', border: '1px solid #E8ECF1', fontSize: '11.5px', color: '#697586' }}>
                Do que você precisa hoje?
              </div>
            </div>
            <div style={{ padding: '14px' }}>
              <div style={{ background: primaryColor, color: '#fff', borderRadius: '14px', padding: '14px' }}>
                <strong style={{ fontSize: '13px', display: 'block' }}>{appName}</strong>
                <span style={{ fontSize: '11px', opacity: 0.9 }}>{tagline}</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
};

export const MasterModulesView: React.FC<{
  municipalities: MunicipalityRecord[];
  onUpdate: (m: MunicipalityRecord) => void;
}> = ({ municipalities, onUpdate }) => {
  const { session } = useAdminAuth();
  const [selectedId, setSelectedId] = useState(municipalities[0]?.id || '');
  const current = municipalities.find((m) => m.id === selectedId) || municipalities[0];
  const [feedback, setFeedback] = useState('');

  if (!current) return null;
  const enabled = current.app_config?.enabled_modules || ALL_MODULES.map((m) => m.key);

  const toggleModule = async (modKey: string) => {
    const next = enabled.includes(modKey)
      ? enabled.filter((k) => k !== modKey)
      : [...enabled, modKey];

    if (session?.mode === 'api' && session.accessToken) {
      await apiRequest(`/api/v1/master/municipalities/${current.id}/config/`, {
        method: 'PATCH',
        body: { enabled_modules: next },
        token: session.accessToken,
      });
    }
    onUpdate({
      ...current,
      app_config: {
        ...(current.app_config || DEMO_MUNICIPALITIES[0].app_config!),
        enabled_modules: next,
      },
    });
    setFeedback('Módulos atualizados para o município.');
  };

  return (
    <>
      <PageTitle
        title="Módulos habilitados"
        subtitle="Ative ou oculte funcionalidades no aplicativo de cada município"
      />
      <Card
        title="Controle modular"
        action={
          <select value={current.id} onChange={(e) => setSelectedId(e.target.value)} style={{ ...inputStyle, width: 'auto' }}>
            {municipalities.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        }
      >
        {feedback && <FeedbackBanner message={feedback} />}
        <div className="admin-grid-2">
          {ALL_MODULES.map((mod) => {
            const active = enabled.includes(mod.key);
            return (
              <label
                key={mod.key}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '14px',
                  borderRadius: '12px',
                  border: active ? '1.5px solid var(--toca-accent-border)' : '1px solid var(--toca-divider)',
                  background: active ? 'var(--toca-accent-soft)' : 'var(--toca-bg)',
                  cursor: 'pointer',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontWeight: 600, fontSize: '14px' }}>
                  <Sliders size={16} color="var(--toca-accent)" />
                  {mod.label}
                </span>
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() => toggleModule(mod.key)}
                  style={{ width: '18px', height: '18px', accentColor: 'var(--toca-accent)' }}
                />
              </label>
            );
          })}
        </div>
      </Card>
    </>
  );
};

export function useMasterMunicipalities() {
  const { session } = useAdminAuth();
  const [municipalities, setMunicipalities] = useState<MunicipalityRecord[]>(DEMO_MUNICIPALITIES);

  useEffect(() => {
    if (session?.mode !== 'api' || !session.accessToken) return;
    apiRequest<{ results: MunicipalityRecord[] }>('/api/v1/master/municipalities/', {
      token: session.accessToken,
    })
      .then((data) => setMunicipalities(extractList(data)))
      .catch(() => {});
  }, [session]);

  return { municipalities, setMunicipalities };
}
