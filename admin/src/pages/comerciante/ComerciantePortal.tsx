import React, { useEffect, useState } from 'react';
import { Route, Routes, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Image,
  LayoutDashboard,
  Megaphone,
  Plus,
  Store,
  Tag,
  User,
} from 'lucide-react';
import { PortalLayout, NavItemConfig } from '../../layouts/PortalLayout';
import { useAdminAuth } from '../../hooks/useAdminAuth';
import { Item, useApi, useCollection } from '../../hooks/useCollection';
import { FieldConfig, ResourceForm, ResourcePage } from '../../components/ResourcePage';
import { BUSINESS_CATEGORIES } from '../prefeitura/PrefeituraModules';
import { DEMO_ADS, DEMO_BUSINESSES, DEMO_OFFERS } from '../../services/demoState';
import {
  Badge,
  Button,
  Card,
  FeedbackBanner,
  Field,
  MiniBarChart,
  PageTitle,
  StatCard,
  StatusBadge,
  inputStyle,
} from '../../components/ui/AdminUI';

const API = '/api/v1/merchant';

const MERCHANT_NAV: NavItemConfig[] = [
  { label: 'Dashboard', to: '/comerciante', icon: LayoutDashboard, end: true },
  { label: 'Dados da empresa', to: '/comerciante/empresa', icon: Store },
  { label: 'Imagens', to: '/comerciante/imagens', icon: Image },
  { label: 'Ofertas', to: '/comerciante/ofertas', icon: Tag },
  { label: 'Campanhas', to: '/comerciante/campanhas', icon: Megaphone },
  { label: 'Relatórios', to: '/comerciante/relatorios', icon: BarChart3 },
  { label: 'Perfil', to: '/comerciante/perfil', icon: User },
];

const MerchantCreateOffer: React.FC<{
  businessId: string;
  businessName: string;
}> = ({ businessId, businessName }) => {
  const navigate = useNavigate();
  const offers = useCollection(`${API}/offers/`, DEMO_OFFERS as unknown as Item[]);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [highlight, setHighlight] = useState('15% OFF');
  const [validUntil, setValidUntil] = useState(() => new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10));
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      business: businessId,
      title,
      description,
      highlight_badge: highlight,
      valid_until: validUntil,
    };

    setError('');
    setFeedback('');
    try {
      await offers.save(
        offers.live ? payload : { ...payload, business_name: businessName, status: 'pending' }
      );
      setFeedback('Oferta enviada para aprovação do administrador municipal!');
      setTitle('');
      setDescription('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível enviar a oferta.');
    }
  };

  return (
    <>
      <PageTitle title="Nova oferta" subtitle="Cadastre sua promoção e envie para aprovação (Fluxo E)" />
      <Card>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '560px' }}>
          <Field label="Título da oferta">
            <input value={title} onChange={(e) => setTitle(e.target.value)} required style={inputStyle} placeholder="Ex.: Café + Bolo de Coco por R$ 14,90" />
          </Field>
          <Field label="Descrição">
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} required rows={4} style={{ ...inputStyle, minHeight: '96px' }} />
          </Field>
          <div className="admin-grid-2">
            <Field label="Selo de destaque">
              <input value={highlight} onChange={(e) => setHighlight(e.target.value)} style={inputStyle} placeholder="Ex.: 20% OFF" />
            </Field>
            <Field label="Validade">
              <input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} required style={inputStyle} />
            </Field>
          </div>
          {feedback && <FeedbackBanner message={feedback} />}
          {error && <FeedbackBanner message={error} tone="error" />}
          <div style={{ display: 'flex', gap: '10px' }}>
            <Button type="submit" disabled={!businessId}>Enviar para aprovação</Button>
            <Button variant="tertiary" onClick={() => navigate('/comerciante/ofertas')}>Cancelar</Button>
          </div>
        </form>
      </Card>
    </>
  );
};

const COMPANY_FIELDS: FieldConfig[] = [
  { name: 'name', label: 'Nome fantasia', required: true },
  { name: 'category', label: 'Categoria', type: 'select', options: BUSINESS_CATEGORIES },
  { name: 'address', label: 'Endereço', required: true },
  { name: 'neighborhood', label: 'Bairro' },
  { name: 'opening_hours', label: 'Horário de funcionamento' },
  { name: 'whatsapp', label: 'WhatsApp (com DDD)' },
  { name: 'phone', label: 'Telefone' },
  { name: 'instagram', label: 'Instagram' },
  { name: 'description', label: 'Descrição', type: 'textarea' },
];
const IMAGE_FIELDS: FieldConfig[] = [
  { name: 'cover_image', label: 'Foto de capa (JPG, PNG ou WEBP até 5 MB)', type: 'image' },
  { name: 'logo', label: 'Logotipo', type: 'image' },
];
const DEMO_COMPANY = DEMO_BUSINESSES as unknown as Item[];

interface MerchantStats {
  business_views: number;
  offer_views: number;
  whatsapp_clicks: number;
  maps_clicks: number;
}
const DEMO_STATS: MerchantStats = { business_views: 342, offer_views: 189, whatsapp_clicks: 64, maps_clicks: 48 };

export const ComerciantePortal: React.FC = () => {
  const navigate = useNavigate();
  const { session } = useAdminAuth();
  const { live, request } = useApi();
  const companies = useCollection(`${API}/businesses/`, DEMO_COMPANY);
  const company = companies.items[0];
  const [stats, setStats] = useState<MerchantStats | null>(live ? null : DEMO_STATS);

  useEffect(() => {
    if (!live) return;
    request<MerchantStats>(`${API}/dashboard/`).then(setStats).catch(() => setStats(null));
  }, [live, request]);

  const value = (n?: number) => n ?? '…';
  const channels = stats && [
    { label: 'Perfil', value: stats.business_views },
    { label: 'Ofertas', value: stats.offer_views },
    { label: 'WhatsApp', value: stats.whatsapp_clicks },
    { label: 'Mapas', value: stats.maps_clicks },
  ];

  return (
    <PortalLayout
      portalTitle="Painel Comerciante"
      portalSubtitle={company?.name ?? (companies.loading ? 'Carregando…' : 'Cadastre sua empresa')}
      accentColor="#16A36A"
      navItems={MERCHANT_NAV}
    >
      {companies.error && <FeedbackBanner message={companies.error} tone="error" />}
      <Routes>
        <Route
          index
          element={
            <>
              <PageTitle
                title="Dashboard do Comerciante"
                subtitle="Acompanhe visualizações da empresa, ofertas e cliques de clientes"
                actions={
                  <Button onClick={() => navigate('/comerciante/ofertas/nova')}>
                    <Plus size={16} /> Nova oferta
                  </Button>
                }
              />
              <div className="admin-grid-4">
                <StatCard label="Visualizações da empresa" value={value(stats?.business_views)} />
                <StatCard label="Visualizações de ofertas" value={value(stats?.offer_views)} accent="#16A36A" />
                <StatCard label="Cliques no WhatsApp" value={value(stats?.whatsapp_clicks)} accent="#16A36A" />
                <StatCard label="Cliques em localização" value={value(stats?.maps_clicks)} accent="#D97706" />
              </div>
            </>
          }
        />

        <Route
          path="empresa"
          element={
            <>
              <PageTitle title="Dados da empresa" subtitle="Mantenha endereço, horário, WhatsApp e redes sempre atualizados" />
              <Card>
                {companies.loading ? (
                  <p style={{ margin: 0 }}>Carregando…</p>
                ) : (
                  <ResourceForm
                    key={company?.id ?? 'new'}
                    fields={COMPANY_FIELDS}
                    item={company}
                    submitLabel="Salvar dados da empresa"
                    successMessage={company ? 'Informações da empresa atualizadas com sucesso!' : 'Empresa enviada para aprovação da Prefeitura.'}
                    onSubmit={(body) => companies.save(body as Record<string, unknown>, company?.id)}
                  />
                )}
              </Card>
            </>
          }
        />

        <Route
          path="imagens"
          element={
            <>
              <PageTitle title="Imagens da empresa" subtitle="Envie logotipo e foto de capa" />
              <Card>
                {!company ? (
                  <p style={{ margin: 0 }}>Cadastre primeiro os dados da empresa.</p>
                ) : (
                  <>
                    {(company.resolved_cover_image || company.cover_image_url) && (
                      <img src={company.resolved_cover_image || company.cover_image_url} alt="Capa atual" style={{ maxWidth: '360px', width: '100%', borderRadius: '12px' }} />
                    )}
                    <ResourceForm
                      key={company.id}
                      fields={IMAGE_FIELDS}
                      item={company}
                      submitLabel="Enviar imagens"
                      successMessage="Imagens salvas."
                      onSubmit={(body) => (body instanceof FormData ? companies.save(body, company.id) : Promise.reject(new Error('Escolha uma imagem.')))}
                    />
                  </>
                )}
              </Card>
            </>
          }
        />

        <Route
          path="ofertas"
          element={
            <ResourcePage
              title="Minhas ofertas"
              subtitle="Toda oferta nova ou alterada passa pela aprovação da Prefeitura"
              endpoint={`${API}/offers/`}
              demo={DEMO_OFFERS as unknown as Item[]}
              newLabel="Nova oferta"
              createTo="/comerciante/ofertas/nova"
              fields={[
                { name: 'title', label: 'Título da oferta', required: true },
                { name: 'highlight_badge', label: 'Selo de destaque' },
                { name: 'valid_until', label: 'Validade', type: 'date', required: true },
                { name: 'image', label: 'Foto da oferta', type: 'image' },
                { name: 'description', label: 'Descrição', type: 'textarea', required: true },
              ]}
              columns={[
                { label: 'Oferta', render: (o) => <strong>{o.title}</strong> },
                { label: 'Destaque', render: (o) => <Badge tone="success">{o.highlight_badge || '—'}</Badge> },
                { label: 'Validade', render: (o) => o.valid_until },
                { label: 'Status', render: (o) => <StatusBadge status={o.status} /> },
              ]}
            />
          }
        />

        <Route path="ofertas/nova" element={<MerchantCreateOffer businessId={company?.id ?? ''} businessName={company?.name ?? ''} />} />

        <Route
          path="campanhas"
          element={
            <ResourcePage
              title="Campanhas e destaque"
              subtitle="Solicite destaque patrocinado (aprovação manual, sem cobrança automática)"
              endpoint={`${API}/advertisements/`}
              demo={DEMO_ADS as unknown as Item[]}
              newLabel="Solicitar destaque"
              successMessage="Solicitação enviada."
              fields={[
                { name: 'title', label: 'Nome da campanha', required: true, initial: company ? `Destaque — ${company.name}` : '' },
                { name: 'placement', label: 'Onde destacar', type: 'select', options: [['sponsored_business', 'Minha empresa'], ['sponsored_offer', 'Minha oferta'], ['banner', 'Banner']] },
                { name: 'start_date', label: 'Início', type: 'date', required: true },
                { name: 'end_date', label: 'Fim', type: 'date', required: true },
              ]}
              columns={[
                { label: 'Campanha', render: (c) => <strong>{c.title}</strong> },
                { label: 'Período', render: (c) => `${String(c.start_date).slice(0, 10)} até ${String(c.end_date).slice(0, 10)}` },
                { label: 'Status', render: (c) => <StatusBadge status={c.status} /> },
              ]}
            />
          }
        />

        <Route
          path="relatorios"
          element={
            <>
              <PageTitle title="Relatórios do comerciante" subtitle="Resultados das suas ofertas e contatos pelo aplicativo" />
              <Card title="Cliques por canal">
                {channels ? <MiniBarChart color="#16A36A" data={channels} /> : <p style={{ margin: 0 }}>Carregando…</p>}
              </Card>
            </>
          }
        />

        <Route
          path="perfil"
          element={
            <>
              <PageTitle title="Perfil do comerciante" subtitle="Dados da sua conta no painel" />
              <Card>
                <p style={{ margin: 0 }}><strong>Nome:</strong> {session?.user.name}</p>
                <p style={{ margin: 0 }}><strong>E-mail:</strong> {session?.user.email}</p>
                <p style={{ margin: 0, color: 'var(--toca-text-secondary)', fontSize: '13px' }}>
                  Município vinculado: <strong>{session?.tenantSlug || 'uniao-dos-palmares'}</strong>
                </p>
              </Card>
            </>
          }
        />
      </Routes>
    </PortalLayout>
  );
};
