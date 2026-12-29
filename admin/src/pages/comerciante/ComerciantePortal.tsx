import React, { useState } from 'react';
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
import { apiRequest } from '../../services/api';
import { DEMO_ADS, DEMO_BUSINESSES, DEMO_OFFERS } from '../../services/demoState';
import { OfferRecord } from '../../types/admin';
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
  onCreated: (offer: OfferRecord) => void;
}> = ({ businessId, businessName, onCreated }) => {
  const navigate = useNavigate();
  const { session } = useAdminAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [highlight, setHighlight] = useState('15% OFF');
  const [validUntil, setValidUntil] = useState('2027-01-20');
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

    let created: OfferRecord;
    if (session?.mode === 'api' && session.accessToken) {
      created = await apiRequest<OfferRecord>('/api/v1/merchant/offers/', {
        method: 'POST',
        body: payload,
        token: session.accessToken,
        tenantSlug: session.tenantSlug,
      });
    } else {
      created = {
        id: `off-${Date.now()}`,
        ...payload,
        business_name: businessName,
        is_sponsored: false,
        status: 'pending',
      };
    }

    onCreated(created);
    setFeedback('Oferta enviada para aprovação do administrador municipal!');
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
          <div style={{ display: 'flex', gap: '10px' }}>
            <Button type="submit">Enviar para aprovação</Button>
            <Button variant="tertiary" onClick={() => navigate('/comerciante/ofertas')}>Cancelar</Button>
          </div>
        </form>
      </Card>
    </>
  );
};

export const ComerciantePortal: React.FC = () => {
  const navigate = useNavigate();
  const { session } = useAdminAuth();
  const [company, setCompany] = useState(DEMO_BUSINESSES[0]);
  const [offers, setOffers] = useState(DEMO_OFFERS);
  const [campaigns, setCampaigns] = useState(DEMO_ADS);
  const [savedMsg, setSavedMsg] = useState('');
  const [uploadError, setUploadError] = useState('');

  const handleImageCheck = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError('');
    const file = e.target.files?.[0];
    if (!file) return;
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setUploadError('Formato inválido. Envie apenas JPG, PNG ou WEBP.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('A imagem deve ter no máximo 5 MB.');
      return;
    }
    setSavedMsg(`Imagem "${file.name}" validada e pronta para envio.`);
  };

  return (
    <PortalLayout
      portalTitle="Painel Comerciante"
      portalSubtitle={company.name}
      accentColor="#16A36A"
      navItems={MERCHANT_NAV}
    >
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
                <StatCard label="Visualizações da empresa" value={342} />
                <StatCard label="Visualizações de ofertas" value={189} accent="#16A36A" />
                <StatCard label="Cliques no WhatsApp" value={64} accent="#16A36A" />
                <StatCard label="Cliques em localização" value={48} accent="#D97706" />
              </div>
              <Card title="Desempenho semanal de contatos">
                <MiniBarChart
                  color="#16A36A"
                  data={[
                    { label: 'Seg', value: 14 },
                    { label: 'Ter', value: 19 },
                    { label: 'Qua', value: 23 },
                    { label: 'Qui', value: 21 },
                    { label: 'Sex', value: 31 },
                    { label: 'Sáb', value: 42 },
                  ]}
                />
              </Card>
            </>
          }
        />

        <Route
          path="empresa"
          element={
            <>
              <PageTitle title="Dados da empresa" subtitle="Mantenha endereço, horário, WhatsApp e redes sempre atualizados" />
              <Card>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSavedMsg('Informações da empresa atualizadas com sucesso!');
                  }}
                  style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '600px' }}
                >
                  <Field label="Nome fantasia">
                    <input value={company.name} onChange={(e) => setCompany({ ...company, name: e.target.value })} required style={inputStyle} />
                  </Field>
                  <div className="admin-grid-2">
                    <Field label="Categoria">
                      <input value={company.category} onChange={(e) => setCompany({ ...company, category: e.target.value })} style={inputStyle} />
                    </Field>
                    <Field label="Horário de funcionamento">
                      <input value={company.opening_hours} onChange={(e) => setCompany({ ...company, opening_hours: e.target.value })} style={inputStyle} />
                    </Field>
                  </div>
                  <Field label="Endereço">
                    <input value={company.address} onChange={(e) => setCompany({ ...company, address: e.target.value })} style={inputStyle} />
                  </Field>
                  <div className="admin-grid-2">
                    <Field label="WhatsApp">
                      <input value={company.whatsapp} onChange={(e) => setCompany({ ...company, whatsapp: e.target.value })} style={inputStyle} />
                    </Field>
                    <Field label="Instagram">
                      <input value={company.instagram} onChange={(e) => setCompany({ ...company, instagram: e.target.value })} style={inputStyle} />
                    </Field>
                  </div>
                  {savedMsg && <FeedbackBanner message={savedMsg} />}
                  <Button type="submit">Salvar dados da empresa</Button>
                </form>
              </Card>
            </>
          }
        />

        <Route
          path="imagens"
          element={
            <>
              <PageTitle title="Imagens da empresa" subtitle="Envie logotipo e fotos de capa (JPG, PNG ou WEBP até 5 MB)" />
              <Card>
                <Field label="Selecionar imagem para validação">
                  <input type="file" accept=".jpg,.jpeg,.png,.webp" onChange={handleImageCheck} />
                </Field>
                {uploadError && <FeedbackBanner message={uploadError} tone="error" />}
                {savedMsg && <FeedbackBanner message={savedMsg} />}
              </Card>
            </>
          }
        />

        <Route
          path="ofertas"
          element={
            <>
              <PageTitle
                title="Minhas ofertas"
                subtitle="Crie promoções locais e acompanhe a aprovação"
                actions={
                  <Button onClick={() => navigate('/comerciante/ofertas/nova')}>
                    <Plus size={16} /> Nova oferta
                  </Button>
                }
              />
              <Card>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead><tr><th>Oferta</th><th>Destaque</th><th>Validade</th><th>Status</th></tr></thead>
                    <tbody>
                      {offers.map((o) => (
                        <tr key={o.id}>
                          <td><strong>{o.title}</strong></td>
                          <td><Badge tone="success">{o.highlight_badge || '—'}</Badge></td>
                          <td>{o.valid_until}</td>
                          <td><StatusBadge status={o.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </>
          }
        />

        <Route
          path="ofertas/nova"
          element={
            <MerchantCreateOffer
              businessId={company.id}
              businessName={company.name}
              onCreated={(o) => setOffers((prev) => [o, ...prev])}
            />
          }
        />

        <Route
          path="campanhas"
          element={
            <>
              <PageTitle
                title="Campanhas e destaque"
                subtitle="Solicite destaque patrocinado (aprovação manual no MVP, sem cobrança automática)"
                actions={
                  <Button
                    onClick={() =>
                      setCampaigns((prev) => [
                        {
                          id: `ad-${Date.now()}`,
                          title: `Solicitação de destaque — ${company.name}`,
                          destination_url: '/tabs/explorar',
                          placement: 'sponsored_business',
                          start_date: '2027-01-05',
                          end_date: '2027-02-05',
                          status: 'pending',
                        },
                        ...prev,
                      ])
                    }
                  >
                    <Plus size={15} /> Solicitar destaque
                  </Button>
                }
              />
              <Card>
                {campaigns.map((c) => (
                  <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--toca-divider)' }}>
                    <div>
                      <strong style={{ display: 'block' }}>{c.title}</strong>
                      <span style={{ fontSize: '12.5px', color: 'var(--toca-text-secondary)' }}>{c.start_date} até {c.end_date}</span>
                    </div>
                    <StatusBadge status={c.status} />
                  </div>
                ))}
              </Card>
            </>
          }
        />

        <Route
          path="relatorios"
          element={
            <>
              <PageTitle title="Relatórios do comerciante" subtitle="Resultados das suas ofertas e contatos pelo aplicativo" />
              <Card title="Cliques por canal">
                <MiniBarChart
                  color="#16A36A"
                  data={[
                    { label: 'Perfil', value: 342 },
                    { label: 'Ofertas', value: 189 },
                    { label: 'WhatsApp', value: 64 },
                    { label: 'Mapas', value: 48 },
                  ]}
                />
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
