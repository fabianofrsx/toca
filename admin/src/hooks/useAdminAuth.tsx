import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AdminUser, PortalType } from '../types/admin';
import { apiRequest } from '../services/api';
import { DEMO_USERS } from '../services/demoState';
import { DEMO_ENABLED } from '../services/demoFlag';

interface AdminSession {
  user: AdminUser;
  accessToken: string | null;
  refreshToken?: string | null;
  portal: PortalType;
  tenantSlug: string | null;
  mode: 'api' | 'demo_local';
}

interface AdminAuthContextValue {
  session: AdminSession | null;
  isAuthenticated: boolean;
  loginWithApi: (email: string, password: string, preferredPortal?: PortalType) => Promise<{ ok: boolean; portal?: PortalType; error?: string }>;
  loginDemoPreview: (portal: PortalType) => void;
  logout: () => void;
}

const STORAGE_KEY = 'toca:admin_session:v1';
const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

function readSession(): AdminSession | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const saved = raw ? (JSON.parse(raw) as AdminSession) : null;
    return saved?.mode === 'demo_local' && !DEMO_ENABLED ? null : saved;
  } catch {
    return null;
  }
}

function inferPortal(user: AdminUser, preferred?: PortalType): PortalType {
  if (preferred === 'master' && user.is_frsx_master) return 'master';
  if (preferred === 'prefeitura' && (user.is_frsx_master || user.memberships.some((m) => ['municipal_admin', 'editor', 'moderator'].includes(m.role_code)))) {
    return 'prefeitura';
  }
  if (preferred === 'comerciante' && (user.is_frsx_master || user.memberships.some((m) => ['advertiser', 'municipal_admin'].includes(m.role_code)))) {
    return 'comerciante';
  }
  if (user.is_frsx_master) return 'master';
  if (user.memberships.some((m) => ['municipal_admin', 'editor', 'moderator'].includes(m.role_code))) {
    return 'prefeitura';
  }
  return 'comerciante';
}

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<AdminSession | null>(readSession);

  const persist = useCallback((next: AdminSession | null) => {
    setSession(next);
    try {
      if (next) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const loginWithApi = useCallback(
    async (email: string, password: string, preferredPortal?: PortalType) => {
      try {
        const res = await apiRequest<{ access: string; refresh: string; user: AdminUser }>(
          '/api/v1/auth/login/',
          { method: 'POST', body: { email, password } }
        );
        const portal = inferPortal(res.user, preferredPortal);
        const tenantSlug = res.user.memberships[0]?.municipality_slug || 'uniao-dos-palmares';
        persist({
          user: res.user,
          accessToken: res.access,
          refreshToken: res.refresh,
          portal,
          tenantSlug,
          mode: 'api',
        });
        return { ok: true, portal };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Não foi possível conectar ao servidor.';
        return { ok: false, error: msg };
      }
    },
    [persist]
  );

  const loginDemoPreview = useCallback(
    (portal: PortalType) => {
      if (!DEMO_ENABLED) return;
      const user = DEMO_USERS[portal];
      persist({
        user,
        accessToken: null,
        portal,
        tenantSlug: 'uniao-dos-palmares',
        mode: 'demo_local',
      });
    },
    [persist]
  );

  const logout = useCallback(() => persist(null), [persist]);

  const value = useMemo<AdminAuthContextValue>(
    () => ({
      session,
      isAuthenticated: Boolean(session),
      loginWithApi,
      loginDemoPreview,
      logout,
    }),
    [session, loginWithApi, loginDemoPreview, logout]
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
};

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  return ctx;
}
