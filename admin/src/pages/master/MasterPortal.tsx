import React from 'react';
import { Route, Routes } from 'react-router-dom';
import {
  BarChart3,
  Building2,
  CreditCard,
  FileSearch,
  Layers,
  LayoutDashboard,
  Megaphone,
  Palette,
  Settings,
  Sliders,
  Users,
} from 'lucide-react';
import { PortalLayout, NavItemConfig } from '../../layouts/PortalLayout';
import { MasterDashboard } from './MasterDashboard';
import {
  MasterModulesView,
  MasterMunicipalitiesList,
  MasterMunicipalityForm,
  MasterWhiteLabelView,
  useMasterMunicipalities,
} from './MasterMunicipalities';
import {
  MasterAdvertisingView,
  MasterAuditView,
  MasterContentView,
  MasterPlansView,
  MasterReportsView,
  MasterSettingsView,
  MasterUsersView,
} from './MasterOperations';

const MASTER_NAV: NavItemConfig[] = [
  { label: 'Dashboard', to: '/master', icon: LayoutDashboard, end: true },
  { label: 'Municípios', to: '/master/municipios', icon: Building2 },
  { label: 'Identidade visual', to: '/master/identidade', icon: Palette },
  { label: 'Módulos', to: '/master/modulos', icon: Sliders },
  { label: 'Planos', to: '/master/planos', icon: CreditCard },
  { label: 'Usuários', to: '/master/usuarios', icon: Users },
  { label: 'Conteúdos', to: '/master/conteudos', icon: Layers },
  { label: 'Publicidade', to: '/master/publicidade', icon: Megaphone },
  { label: 'Relatórios', to: '/master/relatorios', icon: BarChart3 },
  { label: 'Auditoria', to: '/master/auditoria', icon: FileSearch },
  { label: 'Configurações', to: '/master/configuracoes', icon: Settings },
];

export const MasterPortal: React.FC = () => {
  const { municipalities, setMunicipalities } = useMasterMunicipalities();

  const handleToggleActive = (id: string) => {
    setMunicipalities((prev) =>
      prev.map((m) => (m.id === id ? { ...m, active: !m.active } : m))
    );
  };

  const handleSaveMunicipality = (saved: (typeof municipalities)[number], isNew: boolean) => {
    setMunicipalities((prev) =>
      isNew ? [saved, ...prev] : prev.map((m) => (m.id === saved.id ? saved : m))
    );
  };

  return (
    <PortalLayout
      portalTitle="FRSX Master"
      portalSubtitle="Controle Central TOCA"
      accentColor="#2563EB"
      navItems={MASTER_NAV}
    >
      <Routes>
        <Route index element={<MasterDashboard />} />
        <Route
          path="municipios"
          element={
            <MasterMunicipalitiesList
              municipalities={municipalities}
              onToggleActive={handleToggleActive}
            />
          }
        />
        <Route
          path="municipios/novo"
          element={
            <MasterMunicipalityForm
              mode="create"
              municipalities={municipalities}
              onSave={handleSaveMunicipality}
            />
          }
        />
        <Route
          path="municipios/:id/editar"
          element={
            <MasterMunicipalityForm
              mode="edit"
              municipalities={municipalities}
              onSave={handleSaveMunicipality}
            />
          }
        />
        <Route
          path="identidade"
          element={
            <MasterWhiteLabelView
              municipalities={municipalities}
              onUpdate={(u) => handleSaveMunicipality(u, false)}
            />
          }
        />
        <Route
          path="modulos"
          element={
            <MasterModulesView
              municipalities={municipalities}
              onUpdate={(u) => handleSaveMunicipality(u, false)}
            />
          }
        />
        <Route path="planos" element={<MasterPlansView />} />
        <Route path="usuarios" element={<MasterUsersView />} />
        <Route path="conteudos" element={<MasterContentView />} />
        <Route path="publicidade" element={<MasterAdvertisingView />} />
        <Route path="relatorios" element={<MasterReportsView />} />
        <Route path="auditoria" element={<MasterAuditView />} />
        <Route path="configuracoes" element={<MasterSettingsView />} />
      </Routes>
    </PortalLayout>
  );
};
