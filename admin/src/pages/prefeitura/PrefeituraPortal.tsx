import React, { useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import {
  BarChart3,
  Briefcase,
  Building,
  Calendar,
  Compass,
  Image,
  Landmark,
  LayoutDashboard,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { PortalLayout, NavItemConfig } from '../../layouts/PortalLayout';
import { useAdminAuth } from '../../hooks/useAdminAuth';
import { apiRequest } from '../../services/api';
import {
  DEMO_AUDIT_LOGS,
  DEMO_BANNERS,
  DEMO_BUSINESSES,
  DEMO_EVENTS,
  DEMO_OFFERS,
  DEMO_OPPORTUNITIES,
  DEMO_POSTS,
  DEMO_TOURISM,
} from '../../services/demoState';
import { Card, MiniBarChart, PageTitle, StatCard } from '../../components/ui/AdminUI';
import {
  PrefeituraCreateEvent,
  PrefeituraCreatePost,
  PrefeituraEventsList,
  PrefeituraPostsList,
} from './PrefeituraContent';
import {
  PrefeituraBannersView,
  PrefeituraModerationView,
  PrefeituraOpportunitiesView,
  PrefeituraReportsView,
  PrefeituraTourismView,
  PrefeituraUsersSecretariatsView,
} from './PrefeituraModules';

const PREFEITURA_NAV: NavItemConfig[] = [
  { label: 'Dashboard', to: '/prefeitura', icon: LayoutDashboard, end: true },
  { label: 'Comunicados', to: '/prefeitura/comunicados', icon: Landmark },
  { label: 'Eventos', to: '/prefeitura/eventos', icon: Calendar },
  { label: 'Oportunidades', to: '/prefeitura/oportunidades', icon: Briefcase },
  { label: 'Turismo', to: '/prefeitura/turismo', icon: Compass },
  { label: 'Banners', to: '/prefeitura/banners', icon: Image },
  { label: 'Moderação', to: '/prefeitura/moderacao', icon: ShieldAlert },
  { label: 'Usuários', to: '/prefeitura/usuarios', icon: Users },
  { label: 'Secretarias', to: '/prefeitura/secretarias', icon: Building },
  { label: 'Relatórios', to: '/prefeitura/relatorios', icon: BarChart3 },
];

export const PrefeituraPortal: React.FC = () => {
  const { session } = useAdminAuth();
  const [posts, setPosts] = useState(DEMO_POSTS);
  const [events, setEvents] = useState(DEMO_EVENTS);
  const [opportunities, setOpportunities] = useState(DEMO_OPPORTUNITIES);
  const [tourism, setTourism] = useState(DEMO_TOURISM);
  const [banners, setBanners] = useState(DEMO_BANNERS);
  const [businesses, setBusinesses] = useState(DEMO_BUSINESSES);
  const [offers, setOffers] = useState(DEMO_OFFERS);

  const handlePublishPost = async (id: string) => {
    if (session?.mode === 'api' && session.accessToken) {
      await apiRequest(`/api/v1/municipal/posts/${id}/publish/`, {
        method: 'POST',
        token: session.accessToken,
        tenantSlug: session.tenantSlug,
      });
    }
    setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, status: 'published' } : p)));
  };

  const handleArchivePost = async (id: string) => {
    if (session?.mode === 'api' && session.accessToken) {
      await apiRequest(`/api/v1/municipal/posts/${id}/archive/`, {
        method: 'POST',
        token: session.accessToken,
        tenantSlug: session.tenantSlug,
      });
    }
    setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, status: 'archived' } : p)));
  };

  const handleOfferModeration = async (id: string, decision: 'approve' | 'reject') => {
    if (session?.mode === 'api' && session.accessToken) {
      await apiRequest(`/api/v1/municipal/offers/${id}/${decision}/`, {
        method: 'POST',
        token: session.accessToken,
        tenantSlug: session.tenantSlug,
      });
    }
    setOffers((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: decision === 'approve' ? 'published' : 'rejected' } : o))
    );
  };

  const handleBusinessModeration = async (id: string, decision: 'approve' | 'reject') => {
    if (session?.mode === 'api' && session.accessToken) {
      await apiRequest(`/api/v1/municipal/businesses/${id}/${decision}/`, {
        method: 'POST',
        token: session.accessToken,
        tenantSlug: session.tenantSlug,
      });
    }
    setBusinesses((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: decision === 'approve' ? 'published' : 'rejected' } : b))
    );
  };

  const pendingCount =
    offers.filter((o) => o.status === 'pending').length +
    businesses.filter((b) => b.status === 'pending').length;

  return (
    <PortalLayout
      portalTitle="Prefeitura"
      portalSubtitle="União dos Palmares — AL"
      accentColor="#420E00"
      navItems={PREFEITURA_NAV}
    >
      <Routes>
        <Route
          index
          element={
            <>
              <PageTitle
                title="Dashboard Municipal"
                subtitle="Área isolada de União dos Palmares — dados estritamente separados de outros municípios"
                actions={
                  <div
                    style={{
                      background: '#FFFFFF',
                      padding: '8px 14px',
                      borderRadius: '12px',
                      border: '1px solid var(--toca-divider)',
                    }}
                  >
                    <img
                      src={`${import.meta.env.BASE_URL}brand/prefeitura-uniao-dos-palmares.png`}
                      alt="Prefeitura União dos Palmares — Tocando pra Frente"
                      style={{ height: '34px', width: 'auto', display: 'block', objectFit: 'contain' }}
                    />
                  </div>
                }
              />
              <div className="admin-grid-4">
                <StatCard label="Comunicados publicados" value={posts.filter((p) => p.status === 'published').length} />
                <StatCard label="Eventos cadastrados" value={events.length} accent="#DB2777" />
                <StatCard label="Oportunidades" value={opportunities.length} accent="#16A36A" />
                <StatCard label="Pendentes de moderação" value={pendingCount} accent="#F59E0B" />
              </div>
              <Card title="Visualizações semanais da cidade">
                <MiniBarChart
                  data={[
                    { label: 'Seg', value: 112 },
                    { label: 'Ter', value: 148 },
                    { label: 'Qua', value: 165 },
                    { label: 'Qui', value: 192 },
                    { label: 'Sex', value: 230 },
                    { label: 'Sáb', value: 280 },
                  ]}
                />
              </Card>
            </>
          }
        />
        <Route
          path="comunicados"
          element={
            <PrefeituraPostsList
              posts={posts}
              onPublish={handlePublishPost}
              onArchive={handleArchivePost}
            />
          }
        />
        <Route
          path="comunicados/novo"
          element={<PrefeituraCreatePost onCreated={(p) => setPosts((prev) => [p, ...prev])} />}
        />
        <Route path="eventos" element={<PrefeituraEventsList events={events} />} />
        <Route
          path="eventos/novo"
          element={<PrefeituraCreateEvent onCreated={(e) => setEvents((prev) => [e, ...prev])} />}
        />
        <Route
          path="oportunidades"
          element={
            <PrefeituraOpportunitiesView
              items={opportunities}
              onAdd={(o) => setOpportunities((prev) => [o, ...prev])}
            />
          }
        />
        <Route
          path="turismo"
          element={
            <PrefeituraTourismView
              places={tourism}
              onAdd={(t) => setTourism((prev) => [t, ...prev])}
            />
          }
        />
        <Route
          path="banners"
          element={
            <PrefeituraBannersView
              banners={banners}
              onAdd={(b) => setBanners((prev) => [b, ...prev])}
            />
          }
        />
        <Route
          path="moderacao"
          element={
            <PrefeituraModerationView
              businesses={businesses}
              offers={offers}
              auditLogs={DEMO_AUDIT_LOGS}
              onApproveOffer={(id) => handleOfferModeration(id, 'approve')}
              onRejectOffer={(id) => handleOfferModeration(id, 'reject')}
              onApproveBusiness={(id) => handleBusinessModeration(id, 'approve')}
              onRejectBusiness={(id) => handleBusinessModeration(id, 'reject')}
            />
          }
        />
        <Route path="usuarios" element={<PrefeituraUsersSecretariatsView mode="users" />} />
        <Route path="secretarias" element={<PrefeituraUsersSecretariatsView mode="secretariats" />} />
        <Route path="relatorios" element={<PrefeituraReportsView />} />
      </Routes>
    </PortalLayout>
  );
};
