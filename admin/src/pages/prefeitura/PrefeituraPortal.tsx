import React from 'react';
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
  Phone,
  Store,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { PortalLayout, NavItemConfig } from '../../layouts/PortalLayout';
import { DEMO_POSTS } from '../../services/demoState';
import { Card, FeedbackBanner, PageTitle, StatCard } from '../../components/ui/AdminUI';
import { PrefeituraCreatePost, PrefeituraPostsView } from './PrefeituraContent';
import {
  PrefeituraBannersView,
  PrefeituraBusinessesView,
  PrefeituraEventsView,
  PrefeituraModerationView,
  PrefeituraOpportunitiesView,
  PrefeituraReportsView,
  PrefeituraServicesView,
  PrefeituraTourismView,
  PrefeituraUsersSecretariatsView,
  useMunicipalStats,
} from './PrefeituraModules';

const PREFEITURA_NAV: NavItemConfig[] = [
  { label: 'Dashboard', to: '/prefeitura', icon: LayoutDashboard, end: true },
  { label: 'Comunicados', to: '/prefeitura/comunicados', icon: Landmark },
  { label: 'Eventos', to: '/prefeitura/eventos', icon: Calendar },
  { label: 'Oportunidades', to: '/prefeitura/oportunidades', icon: Briefcase },
  { label: 'Turismo', to: '/prefeitura/turismo', icon: Compass },
  { label: 'Comércios', to: '/prefeitura/comercios', icon: Store },
  { label: 'Telefones e serviços', to: '/prefeitura/servicos', icon: Phone },
  { label: 'Banners', to: '/prefeitura/banners', icon: Image },
  { label: 'Moderação', to: '/prefeitura/moderacao', icon: ShieldAlert },
  { label: 'Usuários', to: '/prefeitura/usuarios', icon: Users },
  { label: 'Secretarias', to: '/prefeitura/secretarias', icon: Building },
  { label: 'Relatórios', to: '/prefeitura/relatorios', icon: BarChart3 },
];

const Dashboard: React.FC = () => {
  const { stats, error } = useMunicipalStats();
  const value = (n?: number) => n ?? '…';
  return (
    <>
      <PageTitle
        title="Dashboard Municipal"
        subtitle="Área isolada de União dos Palmares — dados estritamente separados de outros municípios"
        actions={
          <div style={{ background: '#FFFFFF', padding: '8px 14px', borderRadius: '12px', border: '1px solid var(--toca-divider)' }}>
            <img
              src={`${import.meta.env.BASE_URL}brand/prefeitura-uniao-dos-palmares.png`}
              alt="Prefeitura União dos Palmares — Tocando pra Frente"
              style={{ height: '34px', width: 'auto', display: 'block', objectFit: 'contain' }}
            />
          </div>
        }
      />
      {error && <FeedbackBanner message={error} tone="error" />}
      <div className="admin-grid-4">
        <StatCard label="Comunicados publicados" value={value(stats?.posts_published)} />
        <StatCard label="Eventos cadastrados" value={value(stats?.events_total)} accent="#DB2777" />
        <StatCard label="Oportunidades" value={value(stats?.opportunities_published)} accent="#16A36A" />
        <StatCard label="Pendentes de moderação" value={value(stats ? stats.businesses_pending + stats.offers_pending : undefined)} accent="#F59E0B" />
      </div>
      <Card title="Cidade no aplicativo">
        <p style={{ margin: 0 }}>
          {stats ? `${stats.businesses_total} comércios cadastrados e ${stats.views_total} interações registradas.` : 'Carregando…'}
        </p>
      </Card>
    </>
  );
};

export const PrefeituraPortal: React.FC = () => (
  <PortalLayout portalTitle="Prefeitura" portalSubtitle="União dos Palmares — AL" accentColor="#420E00" navItems={PREFEITURA_NAV}>
    <Routes>
      <Route index element={<Dashboard />} />
      <Route path="comunicados" element={<PrefeituraPostsView demo={DEMO_POSTS} />} />
      <Route path="comunicados/novo" element={<PrefeituraCreatePost />} />
      <Route path="eventos" element={<PrefeituraEventsView />} />
      <Route path="oportunidades" element={<PrefeituraOpportunitiesView />} />
      <Route path="turismo" element={<PrefeituraTourismView />} />
      <Route path="comercios" element={<PrefeituraBusinessesView />} />
      <Route path="servicos" element={<PrefeituraServicesView />} />
      <Route path="banners" element={<PrefeituraBannersView />} />
      <Route path="moderacao" element={<PrefeituraModerationView />} />
      <Route path="usuarios" element={<PrefeituraUsersSecretariatsView mode="users" />} />
      <Route path="secretarias" element={<PrefeituraUsersSecretariatsView mode="secretariats" />} />
      <Route path="relatorios" element={<PrefeituraReportsView />} />
    </Routes>
  </PortalLayout>
);
