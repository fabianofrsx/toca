import React, { useEffect, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { ResourcePage, ResourceForm, FieldConfig } from '../../components/ResourcePage';
import { useApi, useCollection, Item } from '../../hooks/useCollection';
import { AuditLogRecord } from '../../types/admin';
import {
  DEMO_AUDIT_LOGS,
  DEMO_BANNERS,
  DEMO_BUSINESSES,
  DEMO_EVENTS,
  DEMO_OFFERS,
  DEMO_OPPORTUNITIES,
  DEMO_TOURISM,
} from '../../services/demoState';
import { Badge, Button, Card, FeedbackBanner, MiniBarChart, PageTitle, StatusBadge } from '../../components/ui/AdminUI';

const API = '/api/v1/municipal';
const demo = (list: unknown) => list as Item[];
const STATUS: FieldConfig = {
  name: 'status',
  label: 'Situação',
  type: 'select',
  options: [['published', 'Publicado'], ['draft', 'Rascunho'], ['archived', 'Arquivado']],
};
const strong = (key: string) => (item: Item) => <strong>{item[key]}</strong>;
const status = { label: 'Status', render: (i: Item) => <StatusBadge status={i.status} /> };
const tag = (key: string) => (item: Item) => <Badge tone="accent">{item[key]}</Badge>;

export const BUSINESS_CATEGORIES = ['Alimentação', 'Mercados', 'Farmácias', 'Moda', 'Beleza', 'Saúde', 'Serviços', 'Educação', 'Turismo', 'Lazer', 'Outros'];

export const PrefeituraEventsView: React.FC = () => (
  <ResourcePage
    title="Eventos da cidade"
    subtitle="Programações culturais, esportivas e comunitárias"
    endpoint={`${API}/events/`}
    demo={demo(DEMO_EVENTS)}
    newLabel="Novo evento"
    fields={[
      { name: 'title', label: 'Título do evento', required: true },
      { name: 'category', label: 'Categoria', type: 'select', options: ['Cultura', 'Música', 'Esportes', 'Religiosos', 'Infantil', 'Outros'] },
      { name: 'start_date', label: 'Data e horário', type: 'datetime', required: true },
      { name: 'location', label: 'Local', required: true, placeholder: 'Ex.: Praça Basiliano Sarmento' },
      { name: 'address', label: 'Endereço' },
      { name: 'organizer', label: 'Organizador', initial: 'Secretaria de Cultura' },
      { name: 'cover_image', label: 'Foto de capa', type: 'image' },
      { name: 'is_free', label: 'Entrada gratuita', type: 'checkbox', initial: true },
      STATUS,
      { name: 'description', label: 'Descrição', type: 'textarea', required: true },
    ]}
    columns={[
      { label: 'Evento', render: strong('title') },
      { label: 'Local', render: (i) => i.location },
      { label: 'Data', render: (i) => (i.start_date ? new Date(i.start_date).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—') },
      status,
    ]}
  />
);

export const PrefeituraOpportunitiesView: React.FC = () => (
  <ResourcePage
    title="Oportunidades"
    subtitle="Vagas de emprego, estágios, cursos gratuitos e seleções"
    endpoint={`${API}/opportunities/`}
    demo={demo(DEMO_OPPORTUNITIES)}
    newLabel="Nova oportunidade"
    fields={[
      { name: 'title', label: 'Título', required: true },
      { name: 'organization', label: 'Empresa / Instituição', required: true },
      { name: 'category', label: 'Categoria', type: 'select', options: ['Empregos', 'Estágios', 'Cursos gratuitos', 'Capacitação profissional', 'Concursos', 'Programas e seleções'] },
      { name: 'deadline', label: 'Inscrições até', type: 'date' },
      { name: 'location', label: 'Local', initial: 'União dos Palmares — AL' },
      { name: 'contact', label: 'Contato' },
      { name: 'application_url', label: 'Link de inscrição', type: 'url' },
      STATUS,
      { name: 'description', label: 'Descrição', type: 'textarea', required: true },
    ]}
    columns={[
      { label: 'Título', render: strong('title') },
      { label: 'Instituição', render: (i) => i.organization },
      { label: 'Categoria', render: tag('category') },
      status,
    ]}
  />
);

export const PrefeituraTourismView: React.FC = () => (
  <ResourcePage
    title="Turismo"
    subtitle="Pontos históricos, natureza, cultura e gastronomia"
    endpoint={`${API}/tourism/`}
    demo={demo(DEMO_TOURISM)}
    newLabel="Novo ponto turístico"
    fields={[
      { name: 'name', label: 'Nome do local', required: true },
      { name: 'category', label: 'Categoria', type: 'select', options: ['Pontos históricos', 'Cultura', 'Natureza', 'Gastronomia', 'Hospedagem', 'Lazer'] },
      { name: 'short_description', label: 'Resumo curto', required: true },
      { name: 'address', label: 'Endereço', required: true },
      { name: 'opening_hours', label: 'Horário', initial: '08h às 17h' },
      { name: 'contact', label: 'Contato' },
      { name: 'cover_image', label: 'Foto', type: 'image' },
      STATUS,
      { name: 'description', label: 'Descrição', type: 'textarea', required: true },
    ]}
    columns={[
      { label: 'Local', render: strong('name') },
      { label: 'Categoria', render: tag('category') },
      { label: 'Endereço', render: (i) => i.address },
      status,
    ]}
  />
);

export const PrefeituraServicesView: React.FC = () => (
  <ResourcePage
    title="Telefones e serviços"
    subtitle="Contatos úteis da cidade: saúde, assistência, coleta, ouvidoria, emergências"
    endpoint={`${API}/services/`}
    newLabel="Novo serviço"
    fields={[
      { name: 'name', label: 'Nome do serviço', required: true, placeholder: 'Ex.: Ouvidoria Municipal' },
      { name: 'department', label: 'Secretaria / órgão', required: true },
      { name: 'phone', label: 'Telefone' },
      { name: 'address', label: 'Endereço' },
      { name: 'opening_hours', label: 'Horário de atendimento' },
      { name: 'service_url', label: 'Link', type: 'url' },
      STATUS,
      { name: 'description', label: 'Descrição', type: 'textarea', required: true },
    ]}
    columns={[
      { label: 'Serviço', render: strong('name') },
      { label: 'Órgão', render: (i) => i.department },
      { label: 'Telefone', render: (i) => i.phone || '—' },
      status,
    ]}
  />
);

export const PrefeituraBannersView: React.FC = () => (
  <ResourcePage
    title="Banners da Home"
    subtitle="Destaques do carrossel principal do aplicativo"
    endpoint={`${API}/banners/`}
    demo={demo(DEMO_BANNERS)}
    newLabel="Novo banner"
    fields={[
      { name: 'title', label: 'Título curto', required: true },
      { name: 'subtitle', label: 'Texto de apoio' },
      { name: 'cta_label', label: 'Texto do botão', initial: 'Saiba mais', required: true },
      { name: 'destination_path', label: 'Ao tocar, abrir', type: 'select', options: [['/tabs/inicio', 'Início'], ['/tabs/eventos', 'Eventos'], ['/tabs/explorar', 'Comércio'], ['/turismo', 'Turismo'], ['/oportunidades', 'Oportunidades'], ['/prefeitura', 'Prefeitura']] },
      { name: 'image', label: 'Imagem do banner', type: 'image' },
      { name: 'order', label: 'Ordem', type: 'number', initial: '1' },
      { name: 'active', label: 'Banner ativo', type: 'checkbox', initial: true },
    ]}
    columns={[
      { label: 'Banner', render: strong('title') },
      { label: 'Botão', render: (i) => i.cta_label },
      { label: 'Status', render: (i) => <StatusBadge status={i.active ? 'active' : 'inactive'} /> },
    ]}
  />
);

export const PrefeituraBusinessesView: React.FC = () => (
  <ResourcePage
    title="Comércios e serviços"
    subtitle="Cadastre os estabelecimentos que aparecem em Explorar"
    endpoint={`${API}/businesses/`}
    demo={demo(DEMO_BUSINESSES)}
    newLabel="Novo comércio"
    fields={[
      { name: 'name', label: 'Nome', required: true },
      { name: 'category', label: 'Categoria', type: 'select', options: BUSINESS_CATEGORIES },
      { name: 'address', label: 'Endereço', required: true },
      { name: 'neighborhood', label: 'Bairro' },
      { name: 'whatsapp', label: 'WhatsApp (com DDD)' },
      { name: 'phone', label: 'Telefone' },
      { name: 'instagram', label: 'Instagram' },
      { name: 'opening_hours', label: 'Horário', placeholder: '08h às 18h' },
      { name: 'cover_image', label: 'Foto', type: 'image' },
      { name: 'status', label: 'Situação', type: 'select', options: [['published', 'Publicado'], ['pending', 'Aguardando aprovação'], ['rejected', 'Rejeitado'], ['archived', 'Arquivado']] },
      { name: 'description', label: 'Descrição', type: 'textarea' },
    ]}
    columns={[
      { label: 'Nome', render: strong('name') },
      { label: 'Categoria', render: tag('category') },
      { label: 'Bairro', render: (i) => i.neighborhood || '—' },
      status,
    ]}
  />
);

/**
 * Fluxo E (Admin side): Moderador / Admin Municipal aprova ou rejeita ofertas e empresas pendentes.
 */
export const PrefeituraModerationView: React.FC = () => {
  const businesses = useCollection(`${API}/businesses/`, demo(DEMO_BUSINESSES));
  const offers = useCollection(`${API}/offers/`, demo(DEMO_OFFERS));
  const logs = useCollection<AuditLogRecord>(`${API}/audit-logs/`, DEMO_AUDIT_LOGS);

  const rows = (col: typeof businesses, title: (i: Item) => string, detail: (i: Item) => string) =>
    col.items.length === 0 ? (
      <p style={{ margin: 0, color: 'var(--toca-text-secondary)' }}>{col.loading ? 'Carregando…' : 'Nada para analisar.'}</p>
    ) : (
      col.items.map((item) => (
        <div key={item.id} className="admin-review-row">
          <div className="admin-review-info">
            <strong style={{ display: 'block', fontSize: '14px' }}>{title(item)}</strong>
            <span style={{ fontSize: '12px', color: 'var(--toca-text-secondary)' }}>{detail(item)}</span>
          </div>
          <div className="admin-review-actions">
            <StatusBadge status={item.status} />
            {item.status === 'pending' && (
              <>
                <Button size="sm" onClick={() => col.act(item.id, 'approve', { status: 'published' })}><CheckCircle2 size={14} /> Aprovar</Button>
                <Button size="sm" variant="danger" onClick={() => col.act(item.id, 'reject', { status: 'rejected' })}><XCircle size={14} /> Rejeitar</Button>
              </>
            )}
          </div>
        </div>
      ))
    );

  const error = businesses.error || offers.error || logs.error;
  return (
    <>
      <PageTitle title="Moderação e Histórico" subtitle="Aprove ou rejeite ofertas e estabelecimentos enviados por comerciantes" />
      {error && <FeedbackBanner message={error} tone="error" />}
      <div className="admin-grid-2">
        <Card title="Ofertas de comerciantes">{rows(offers, (o) => o.title, (o) => `${o.business_name} · até ${o.valid_until}`)}</Card>
        <Card title="Estabelecimentos cadastrados">{rows(businesses, (b) => b.name, (b) => `${b.category} · ${b.neighborhood}`)}</Card>
      </div>
      <Card title="Histórico de alterações do município">
        {logs.items.slice(0, 20).map((log) => (
          <div key={log.id} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '8px', fontSize: '13px', padding: '8px 0', borderBottom: '1px solid var(--toca-divider)' }}>
            <span><code>{log.action}</code> · {log.actor_email || 'Operador'}</span>
            <span style={{ color: 'var(--toca-text-muted)' }}>{log.target_model}</span>
          </div>
        ))}
      </Card>
    </>
  );
};

const DEPARTMENTS = ['Comunicação', 'Cultura', 'Turismo', 'Saúde', 'Educação', 'Administração', 'Desenvolvimento Econômico'];
const DEMO_MEMBERS: Item[] = [
  { id: 'm1', user_name: 'Ana Comunicação', user_email: 'comunicacao@uniao.demo.local', department: 'Comunicação', role_code: 'editor' },
];
const ROLE_LABEL: Record<string, string> = { municipal_admin: 'Administrador', editor: 'Editor', moderator: 'Moderador', advertiser: 'Comerciante' };

export const PrefeituraUsersSecretariatsView: React.FC<{ mode: 'users' | 'secretariats' }> = ({ mode }) => {
  const members = useCollection(`${API}/members/`, DEMO_MEMBERS);
  const fields: FieldConfig[] = [
    { name: 'name', label: 'Nome', required: true },
    { name: 'email', label: 'E-mail institucional', type: 'email', required: true },
    { name: 'password', label: 'Senha inicial (mínimo 8)', required: true },
    { name: 'role_code', label: 'Perfil', type: 'select', options: [['editor', 'Editor de secretaria'], ['moderator', 'Moderador'], ['advertiser', 'Comerciante'], ['municipal_admin', 'Administrador municipal']] },
    { name: 'department', label: 'Secretaria', type: 'select', options: DEPARTMENTS },
  ];
  return (
    <>
      <PageTitle
        title={mode === 'users' ? 'Usuários e permissões' : 'Secretarias'}
        subtitle="Cada servidor acessa somente o seu município. Só o administrador municipal gerencia a equipe."
      />
      {members.error && <FeedbackBanner message={members.error} tone="error" />}
      <Card title="Adicionar pessoa à equipe">
        <ResourceForm fields={fields} submitLabel="Criar acesso" successMessage="Acesso criado." onSubmit={(body) => members.save(body as Record<string, unknown>)} />
      </Card>
      <Card>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Nome</th><th>E-mail</th><th>Secretaria</th><th>Perfil</th></tr></thead>
            <tbody>
              {members.items.map((m) => (
                <tr key={m.id}>
                  <td><strong>{m.user_name || m.name}</strong></td>
                  <td>{m.user_email || m.email}</td>
                  <td><Badge tone="civic">{m.department || '—'}</Badge></td>
                  <td>{ROLE_LABEL[m.role_code] || m.role_code}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
};

export interface MunicipalStats {
  posts_published: number;
  events_total: number;
  opportunities_published: number;
  businesses_total: number;
  businesses_pending: number;
  offers_pending: number;
  views_total: number;
}

const DEMO_STATS: MunicipalStats = { posts_published: 3, events_total: 3, opportunities_published: 3, businesses_total: 4, businesses_pending: 1, offers_pending: 1, views_total: 1127 };

export function useMunicipalStats() {
  const { live, request } = useApi();
  const [stats, setStats] = useState<MunicipalStats | null>(live ? null : DEMO_STATS);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!live) return;
    request<MunicipalStats>(`${API}/dashboard/`)
      .then(setStats)
      .catch((err) => setError(err.message));
  }, [live, request]);
  return { stats, error };
}

export const PrefeituraReportsView: React.FC = () => {
  const { stats, error } = useMunicipalStats();
  return (
    <>
      <PageTitle title="Relatórios municipais" subtitle="Números atuais do aplicativo na cidade" />
      {error && <FeedbackBanner message={error} tone="error" />}
      <Card title="Conteúdo publicado" subtitle={stats ? `${stats.views_total} interações registradas` : 'Carregando…'}>
        {stats && (
          <MiniBarChart
            data={[
              { label: 'Comunicados', value: stats.posts_published },
              { label: 'Eventos', value: stats.events_total },
              { label: 'Oportunidades', value: stats.opportunities_published },
              { label: 'Comércios', value: stats.businesses_total },
            ]}
          />
        )}
      </Card>
    </>
  );
};
