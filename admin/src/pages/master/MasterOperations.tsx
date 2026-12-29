import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { useAdminAuth } from '../../hooks/useAdminAuth';
import { apiRequest, extractList } from '../../services/api';
import {
  DEMO_ADS,
  DEMO_AUDIT_LOGS,
  DEMO_EVENTS,
  DEMO_PLANS,
  DEMO_POSTS,
  DEMO_USERS,
} from '../../services/demoState';
import {
  AdminUser,
  AuditLogRecord,
  CommercialPlanRecord,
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

export const MasterPlansView: React.FC = () => {
  const { session } = useAdminAuth();
  const [plans, setPlans] = useState<CommercialPlanRecord[]>(DEMO_PLANS);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('1990');
  const [limit, setLimit] = useState('15');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (session?.mode !== 'api' || !session.accessToken) return;
    apiRequest<{ results: CommercialPlanRecord[] }>('/api/v1/master/plans/', { token: session.accessToken })
      .then((data) => setPlans(extractList(data)))
      .catch(() => {});
  }, [session]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name,
      price: Number(price),
      admin_user_limit: Number(limit),
      available_modules: ['explore', 'events', 'official_posts', 'tourism'],
      features: ['App white-label Android', 'Painel Prefeitura'],
      status: 'active' as const,
      billing_period: 'monthly' as const,
    };
    if (session?.mode === 'api' && session.accessToken) {
      const created = await apiRequest<CommercialPlanRecord>('/api/v1/master/plans/', {
        method: 'POST',
        body: payload,
        token: session.accessToken,
      });
      setPlans((prev) => [...prev, created]);
    } else {
      setPlans((prev) => [...prev, { id: `plan-${Date.now()}`, ...payload }]);
    }
    setName('');
    setFeedback('Plano comercial cadastrado (estrutura preparada sem cobrança automática no MVP).');
  };

  return (
    <>
      <PageTitle
        title="Planos comerciais"
        subtitle="Estrutura comercial preparada para contratação por município (sem cobrança automática no MVP)"
      />
      {feedback && <FeedbackBanner message={feedback} />}
      <div className="admin-grid-2">
        {plans.map((p) => (
          <Card key={p.id} title={p.name} action={<StatusBadge status={p.status} />}>
            <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--toca-accent)' }}>
              R$ {Number(p.price).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              <span style={{ fontSize: '13px', color: 'var(--toca-text-secondary)', fontWeight: 500 }}>
                /{p.billing_period === 'monthly' ? 'mês' : p.billing_period}
              </span>
            </div>
            <p style={{ margin: 0, fontSize: '13px', color: 'var(--toca-text-secondary)' }}>
              Limite de operadores administrativos: <strong>{p.admin_user_limit}</strong>
            </p>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {p.features.map((f) => (
                <Badge key={f} tone="accent">{f}</Badge>
              ))}
            </div>
          </Card>
        ))}
      </div>

      <Card title="Novo plano comercial">
        <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', alignItems: 'end' }}>
          <Field label="Nome do plano">
            <input value={name} onChange={(e) => setName(e.target.value)} required style={inputStyle} placeholder="Ex.: Metrópole Plus" />
          </Field>
          <Field label="Valor mensal (R$)">
            <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} required style={inputStyle} />
          </Field>
          <Field label="Limite de usuários admin">
            <input type="number" value={limit} onChange={(e) => setLimit(e.target.value)} required style={inputStyle} />
          </Field>
          <Button type="submit"><Plus size={16} /> Adicionar plano</Button>
        </form>
      </Card>
    </>
  );
};

export const MasterUsersView: React.FC = () => {
  const { session } = useAdminAuth();
  const [users, setUsers] = useState<AdminUser[]>(Object.values(DEMO_USERS));

  useEffect(() => {
    if (session?.mode !== 'api' || !session.accessToken) return;
    apiRequest<{ results: AdminUser[] }>('/api/v1/master/users/', { token: session.accessToken })
      .then((data) => setUsers(extractList(data)))
      .catch(() => {});
  }, [session]);

  return (
    <>
      <PageTitle title="Usuários da plataforma" subtitle="Administradores FRSX, gestores municipais, editores e anunciantes" />
      <Card>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>E-mail</th>
                <th>Perfil</th>
                <th>Município</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.name}</strong></td>
                  <td>{u.email}</td>
                  <td>
                    <Badge tone={u.is_frsx_master ? 'civic' : 'accent'}>
                      {u.is_frsx_master ? 'FRSX Master' : u.memberships[0]?.role_name || 'Cidadão'}
                    </Badge>
                  </td>
                  <td>{u.is_frsx_master ? 'Global' : u.memberships[0]?.municipality_name || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
};

export const MasterContentView: React.FC = () => (
  <>
    <PageTitle title="Conteúdos dos municípios" subtitle="Visão centralizada de comunicados, eventos e publicações" />
    <div className="admin-grid-2">
      <Card title="Comunicados oficiais recentes">
        {DEMO_POSTS.map((p) => (
          <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--toca-divider)' }}>
            <div>
              <strong style={{ display: 'block', fontSize: '14px' }}>{p.title}</strong>
              <span style={{ fontSize: '12px', color: 'var(--toca-text-secondary)' }}>{p.department}</span>
            </div>
            <StatusBadge status={p.status} />
          </div>
        ))}
      </Card>
      <Card title="Eventos publicados">
        {DEMO_EVENTS.map((ev) => (
          <div key={ev.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--toca-divider)' }}>
            <div>
              <strong style={{ display: 'block', fontSize: '14px' }}>{ev.title}</strong>
              <span style={{ fontSize: '12px', color: 'var(--toca-text-secondary)' }}>{ev.location}</span>
            </div>
            <StatusBadge status={ev.status} />
          </div>
        ))}
      </Card>
    </div>
  </>
);

export const MasterAdvertisingView: React.FC = () => (
  <>
    <PageTitle title="Publicidade" subtitle="Controle de banners patrocinados, destaques e períodos de exibição" />
    <Card>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Campanha</th>
              <th>Posicionamento</th>
              <th>Período</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {DEMO_ADS.map((ad) => (
              <tr key={ad.id}>
                <td><strong>{ad.title}</strong></td>
                <td><Badge tone="warning">{ad.placement}</Badge></td>
                <td>{ad.start_date} até {ad.end_date}</td>
                <td><StatusBadge status={ad.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  </>
);

export const MasterReportsView: React.FC = () => (
  <>
    <PageTitle title="Relatórios consolidados" subtitle="Acessos, cliques em WhatsApp, links externos e desempenho de campanhas" />
    <div className="admin-grid-2">
      <Card title="Eventos e estabelecimentos mais acessados">
        <MiniBarChart
          data={[
            { label: 'Serra Dourada', value: 340 },
            { label: 'Noite Cultural', value: 295 },
            { label: 'Serra Barriga', value: 260 },
            { label: 'Bom Fruto', value: 190 },
          ]}
        />
      </Card>
      <Card title="Conversões de contato (WhatsApp e Mapas)">
        <MiniBarChart
          color="#16A36A"
          data={[
            { label: 'WhatsApp', value: 94 },
            { label: 'Como chegar', value: 118 },
            { label: 'Inscrições', value: 61 },
            { label: 'Anúncios', value: 47 },
          ]}
        />
      </Card>
    </div>
  </>
);

export const MasterAuditView: React.FC = () => {
  const { session } = useAdminAuth();
  const [logs, setLogs] = useState<AuditLogRecord[]>(DEMO_AUDIT_LOGS);

  useEffect(() => {
    if (session?.mode !== 'api' || !session.accessToken) return;
    apiRequest<{ results: AuditLogRecord[] }>('/api/v1/master/audit-logs/', { token: session.accessToken })
      .then((data) => setLogs(extractList(data)))
      .catch(() => {});
  }, [session]);

  return (
    <>
      <PageTitle title="Auditoria" subtitle="Histórico completo de atividades administrativas da plataforma" />
      <Card>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Ação</th>
                <th>Operador</th>
                <th>Município</th>
                <th>Alvo</th>
                <th>IP</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td><code>{log.action}</code></td>
                  <td>{log.actor_email || 'Sistema'}</td>
                  <td>{log.municipality_name || 'Global'}</td>
                  <td>{log.target_model} ({log.target_id.slice(0, 8)})</td>
                  <td>{log.ip_address || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
};

export const MasterSettingsView: React.FC = () => (
  <>
    <PageTitle title="Configurações da Plataforma" subtitle="Parâmetros globais FRSX, domínio e conformidade LGPD" />
    <Card title="Ambiente e domínio preparado">
      <p style={{ margin: 0, fontSize: '14px', color: 'var(--toca-text-secondary)', lineHeight: 1.6 }}>
        Domínio previsto para homologação/produção: <strong><code>toca.frsx.com.br</code></strong>.
        Publicação em VPS/produção somente após conclusão das Etapas 5–7 e autorização expressa.
      </p>
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <Badge tone="success">Isolamento Multi-tenant Ativo</Badge>
        <Badge tone="civic">Separação Oficial vs. Publicidade</Badge>
        <Badge tone="accent">LGPD Sem CPF Obrigatório</Badge>
      </div>
    </Card>
  </>
);
