import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X, type LucideIcon } from 'lucide-react';
import { useAdminAuth } from '../hooks/useAdminAuth';
import { Badge } from '../components/ui/AdminUI';
import { TocaLogo } from '../components/ui/TocaLogo';

export interface NavItemConfig {
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
}

export interface PortalLayoutProps {
  portalTitle: string;
  portalSubtitle: string;
  accentColor?: string;
  navItems: NavItemConfig[];
  children: React.ReactNode;
}

export const PortalLayout: React.FC<PortalLayoutProps> = ({
  portalTitle,
  portalSubtitle,
  accentColor = '#2563EB',
  navItems,
  children,
}) => {
  const { session, logout } = useAdminAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="admin-shell">
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(23,33,43,0.4)', zIndex: 55 }}
        />
      )}

      <aside className={`admin-sidebar ${mobileOpen ? 'open' : ''}`} aria-label={`Menu ${portalTitle}`}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', padding: '0 6px' }}>
          <TocaLogo size="sm" accentColor={accentColor} subtitle={`${portalTitle} · ${portalSubtitle}`} />
          <button
            type="button"
            className="admin-mobile-menu-btn"
            onClick={() => setMobileOpen(false)}
            aria-label="Fechar menu"
            style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
          >
            <X size={20} />
          </button>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '10px 12px',
                  borderRadius: '11px',
                  fontSize: '14px',
                  fontWeight: isActive ? 700 : 500,
                  background: isActive ? 'var(--toca-accent-soft)' : 'transparent',
                  color: isActive ? 'var(--toca-accent)' : 'var(--toca-text-primary)',
                })}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div style={{ paddingTop: '14px', borderTop: '1px solid var(--toca-divider)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ padding: '0 8px' }}>
            <strong style={{ display: 'block', fontSize: '13px' }}>{session?.user.name}</strong>
            <span style={{ fontSize: '11.5px', color: 'var(--toca-text-secondary)' }}>{session?.user.email}</span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '9px 12px',
              borderRadius: '10px',
              border: '1px solid var(--toca-divider)',
              background: 'var(--toca-bg)',
              color: 'var(--toca-text-primary)',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <LogOut size={16} />
            <span>Sair do painel</span>
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              className="admin-mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Abrir menu lateral"
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                border: '1px solid var(--toca-divider)',
                background: 'var(--toca-surface)',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <Menu size={19} />
            </button>
            <Badge tone="civic">{session?.tenantSlug || 'Plataforma Global'}</Badge>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Badge tone={session?.mode === 'api' ? 'success' : 'warning'}>
              {session?.mode === 'api' ? 'API REST Conectada' : 'Prévia Demonstrativa Local'}
            </Badge>
          </div>
        </header>

        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
};
