import React, { useState } from 'react';
import { CheckCircle2, Plus, XCircle } from 'lucide-react';
import {
  AuditLogRecord,
  BannerRecord,
  BusinessRecord,
  OfferRecord,
  OpportunityRecord,
  TourismRecord,
} from '../../types/admin';
import {
  Badge,
  Button,
  Card,
  FeedbackBanner,
  Field,
  MiniBarChart,
  PageTitle,
  StatusBadge,
  inputStyle,
} from '../../components/ui/AdminUI';

export const PrefeituraOpportunitiesView: React.FC<{
  items: OpportunityRecord[];
  onAdd: (item: OpportunityRecord) => void;
}> = ({ items, onAdd }) => {
  const [title, setTitle] = useState('');
  const [organization, setOrganization] = useState('');
  const [category, setCategory] = useState('Cursos gratuitos');
  const [url, setUrl] = useState('https://exemplo.frsx.com.br/inscricao');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      id: `opp-${Date.now()}`,
      title,
      description: 'Oportunidade cadastrada pelo painel municipal.',
      organization,
      category,
      location: 'União dos Palmares — AL',
      application_url: url,
      status: 'published',
    });
    setTitle('');
    setOrganization('');
  };

  return (
    <>
      <PageTitle title="Oportunidades" subtitle="Publique vagas de emprego, estágios, cursos gratuitos e seleções" />
      <Card title="Publicar nova oportunidade">
        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', alignItems: 'end' }}>
          <Field label="Título"><input value={title} onChange={(e) => setTitle(e.target.value)} required style={inputStyle} /></Field>
          <Field label="Empresa / Instituição"><input value={organization} onChange={(e) => setOrganization(e.target.value)} required style={inputStyle} /></Field>
          <Field label="Categoria">
            <select value={category} onChange={(e) => setCategory(e.target.value)} style={inputStyle}>
              {['Empregos', 'Estágios', 'Cursos gratuitos', 'Capacitação profissional', 'Concursos', 'Programas e seleções'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Link de inscrição"><input type="url" value={url} onChange={(e) => setUrl(e.target.value)} required style={inputStyle} /></Field>
          <Button type="submit"><Plus size={15} /> Publicar</Button>
        </form>
      </Card>
      <Card>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Título</th><th>Instituição</th><th>Categoria</th><th>Status</th></tr></thead>
            <tbody>
              {items.map((o) => (
                <tr key={o.id}>
                  <td><strong>{o.title}</strong></td>
                  <td>{o.organization}</td>
                  <td><Badge tone="accent">{o.category}</Badge></td>
                  <td><StatusBadge status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
};

export const PrefeituraTourismView: React.FC<{
  places: TourismRecord[];
  onAdd: (item: TourismRecord) => void;
}> = ({ places, onAdd }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Pontos históricos');
  const [address, setAddress] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      id: `tour-${Date.now()}`,
      name,
      category,
      short_description: address,
      description: 'Ponto turístico cadastrado pelo painel municipal.',
      address,
      opening_hours: '08h às 17h',
      status: 'published',
    });
    setName('');
    setAddress('');
  };

  return (
    <>
      <PageTitle title="Turismo" subtitle="Gerencie pontos históricos, natureza, cultura e gastronomia" />
      <Card title="Novo ponto turístico">
        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', alignItems: 'end' }}>
          <Field label="Nome do local"><input value={name} onChange={(e) => setName(e.target.value)} required style={inputStyle} /></Field>
          <Field label="Categoria">
            <select value={category} onChange={(e) => setCategory(e.target.value)} style={inputStyle}>
              {['Pontos históricos', 'Cultura', 'Natureza', 'Gastronomia', 'Hospedagem', 'Lazer'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Endereço"><input value={address} onChange={(e) => setAddress(e.target.value)} required style={inputStyle} /></Field>
          <Button type="submit"><Plus size={15} /> Adicionar local</Button>
        </form>
      </Card>
      <Card>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Local</th><th>Categoria</th><th>Endereço</th><th>Status</th></tr></thead>
            <tbody>
              {places.map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.name}</strong></td>
                  <td><Badge tone="accent">{p.category}</Badge></td>
                  <td>{p.address}</td>
                  <td><StatusBadge status={p.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
};

export const PrefeituraBannersView: React.FC<{
  banners: BannerRecord[];
  onAdd: (b: BannerRecord) => void;
}> = ({ banners, onAdd }) => {
  const [title, setTitle] = useState('');
  const [cta, setCta] = useState('Saiba mais');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      id: `ban-${Date.now()}`,
      title,
      subtitle: 'Destaque municipal',
      cta_label: cta,
      destination_type: 'internal',
      destination_path: '/prefeitura',
      is_sponsored: false,
      active: true,
      order: banners.length + 1,
    });
    setTitle('');
  };

  return (
    <>
      <PageTitle title="Banners da Home" subtitle="Configure destaques administráveis do carrossel principal" />
      <Card title="Novo banner">
        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr auto', gap: '12px', alignItems: 'end' }}>
          <Field label="Título curto"><input value={title} onChange={(e) => setTitle(e.target.value)} required style={inputStyle} /></Field>
          <Field label="Chamada (CTA)"><input value={cta} onChange={(e) => setCta(e.target.value)} required style={inputStyle} /></Field>
          <Button type="submit"><Plus size={15} /> Salvar banner</Button>
        </form>
      </Card>
      <Card>
        {banners.map((b) => (
          <div key={b.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--toca-divider)' }}>
            <div>
              <strong style={{ display: 'block' }}>{b.title}</strong>
              <span style={{ fontSize: '12.5px', color: 'var(--toca-text-secondary)' }}>CTA: {b.cta_label} · Destino: {b.destination_path}</span>
            </div>
            <StatusBadge status={b.active ? 'active' : 'inactive'} />
          </div>
        ))}
      </Card>
    </>
  );
};

/**
 * Fluxo E (Admin side): Moderador / Admin Municipal aprova ou rejeita ofertas e empresas pendentes.
 */
export const PrefeituraModerationView: React.FC<{
  businesses: BusinessRecord[];
  offers: OfferRecord[];
  auditLogs: AuditLogRecord[];
  onApproveOffer: (id: string) => void;
  onRejectOffer: (id: string) => void;
  onApproveBusiness: (id: string) => void;
  onRejectBusiness: (id: string) => void;
}> = ({
  businesses,
  offers,
  auditLogs,
  onApproveOffer,
  onRejectOffer,
  onApproveBusiness,
  onRejectBusiness,
}) => (
  <>
    <PageTitle title="Moderação e Histórico" subtitle="Aprove ou rejeite ofertas e estabelecimentos enviados por comerciantes" />
    <div className="admin-grid-2">
      <Card title="Ofertas de comerciantes">
        {offers.map((off) => (
          <div key={off.id} className="admin-review-row">
            <div className="admin-review-info">
              <strong style={{ display: 'block', fontSize: '14px' }}>{off.title}</strong>
              <span style={{ fontSize: '12px', color: 'var(--toca-text-secondary)' }}>{off.business_name} · até {off.valid_until}</span>
            </div>
            <div className="admin-review-actions">
              <StatusBadge status={off.status} />
              {off.status === 'pending' && (
                <>
                  <Button size="sm" onClick={() => onApproveOffer(off.id)}><CheckCircle2 size={14} /> Aprovar</Button>
                  <Button size="sm" variant="danger" onClick={() => onRejectOffer(off.id)}><XCircle size={14} /> Rejeitar</Button>
                </>
              )}
            </div>
          </div>
        ))}
      </Card>

      <Card title="Estabelecimentos cadastrados">
        {businesses.map((biz) => (
          <div key={biz.id} className="admin-review-row">
            <div className="admin-review-info">
              <strong style={{ display: 'block', fontSize: '14px' }}>{biz.name}</strong>
              <span style={{ fontSize: '12px', color: 'var(--toca-text-secondary)' }}>{biz.category} · {biz.neighborhood}</span>
            </div>
            <div className="admin-review-actions">
              <StatusBadge status={biz.status} />
              {biz.status === 'pending' && (
                <>
                  <Button size="sm" onClick={() => onApproveBusiness(biz.id)}>Aprovar</Button>
                  <Button size="sm" variant="danger" onClick={() => onRejectBusiness(biz.id)}>Rejeitar</Button>
                </>
              )}
            </div>
          </div>
        ))}
      </Card>
    </div>

    <Card title="Histórico de alterações do município">
      {auditLogs.map((log) => (
        <div key={log.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', padding: '8px 0', borderBottom: '1px solid var(--toca-divider)' }}>
          <span><code>{log.action}</code> · {log.actor_email || 'Operador'}</span>
          <span style={{ color: 'var(--toca-text-muted)' }}>{log.target_model}</span>
        </div>
      ))}
    </Card>
  </>
);

export const PrefeituraUsersSecretariatsView: React.FC<{ mode: 'users' | 'secretariats' }> = ({ mode }) => {
  const [members, setMembers] = useState([
    { id: 'm1', name: 'Ana Comunicação', email: 'comunicacao@uniao.demo.local', department: 'Comunicação', role: 'Editor', modules: ['official_posts', 'notifications'] },
    { id: 'm2', name: 'Carlos Cultura', email: 'cultura@uniao.demo.local', department: 'Cultura', role: 'Editor', modules: ['events'] },
    { id: 'm3', name: 'Lúcia Turismo', email: 'turismo@uniao.demo.local', department: 'Turismo', role: 'Editor', modules: ['tourism'] },
  ]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [dept, setDept] = useState('Desenvolvimento Econômico');
  const [feedback, setFeedback] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setMembers((prev) => [
      ...prev,
      { id: `m-${Date.now()}`, name, email, department: dept, role: 'Editor', modules: ['opportunities'] },
    ]);
    setName('');
    setEmail('');
    setFeedback('Operador de secretaria adicionado com acesso restrito aos módulos autorizados.');
  };

  return (
    <>
      <PageTitle
        title={mode === 'users' ? 'Usuários e permissões' : 'Secretarias'}
        subtitle="Cada servidor acessa somente os módulos autorizados do seu município"
      />
      {feedback && <FeedbackBanner message={feedback} />}
      <Card title="Adicionar operador de secretaria">
        <form onSubmit={handleAdd} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '12px', alignItems: 'end' }}>
          <Field label="Nome"><input value={name} onChange={(e) => setName(e.target.value)} required style={inputStyle} /></Field>
          <Field label="E-mail institucional"><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required style={inputStyle} /></Field>
          <Field label="Secretaria">
            <select value={dept} onChange={(e) => setDept(e.target.value)} style={inputStyle}>
              {['Comunicação', 'Cultura', 'Turismo', 'Administração', 'Desenvolvimento Econômico'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </Field>
          <Button type="submit"><Plus size={15} /> Criar operador</Button>
        </form>
      </Card>

      <Card>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Servidor</th><th>E-mail</th><th>Secretaria</th><th>Módulos permitidos</th></tr></thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.id}>
                  <td><strong>{m.name}</strong></td>
                  <td>{m.email}</td>
                  <td><Badge tone="civic">{m.department}</Badge></td>
                  <td>{m.modules.map((mod) => <span key={mod} style={{ marginRight: '6px' }}><Badge>{mod}</Badge></span>)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
};

export const PrefeituraReportsView: React.FC = () => (
  <>
    <PageTitle title="Relatórios municipais" subtitle="Visualizações de comunicados, eventos e engajamento dos cidadãos" />
    <div className="admin-grid-2">
      <Card title="Visualizações por módulo">
        <MiniBarChart
          data={[
            { label: 'Eventos', value: 420 },
            { label: 'Comércio', value: 380 },
            { label: 'Prefeitura', value: 310 },
            { label: 'Vagas/Cursos', value: 245 },
            { label: 'Turismo', value: 190 },
          ]}
        />
      </Card>
      <Card title="Notificações enviadas por categoria">
        <MiniBarChart
          color="#16A36A"
          data={[
            { label: 'Oficiais', value: 18 },
            { label: 'Eventos', value: 12 },
            { label: 'Vagas', value: 9 },
            { label: 'Avisos', value: 6 },
          ]}
        />
      </Card>
    </div>
  </>
);
