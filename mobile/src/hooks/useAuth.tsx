import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export interface NotificationPreferences {
  official: boolean;
  events: boolean;
  opportunities: boolean;
  updates: boolean;
}

export interface CitizenUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  createdAt: string;
  syncMode: 'local_preview';
}

interface StoredAccount {
  id: string;
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  createdAt: string;
}

interface AuthContextValue {
  user: CitizenUser | null;
  isAuthenticated: boolean;
  notificationPrefs: NotificationPreferences;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  }) => { ok: boolean; error?: string };
  login: (email: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  updateProfile: (payload: { name: string; phone?: string }) => { ok: boolean; error?: string };
  deleteAccount: () => void;
  updateNotificationPrefs: (next: Partial<NotificationPreferences>) => void;
}

const SESSION_KEY = 'toca:auth_session:v1';
const ACCOUNTS_KEY = 'toca:auth_accounts:v1';
const PREFS_KEY = 'toca:notification_prefs:v1';

const DEFAULT_PREFS: NotificationPreferences = {
  official: true,
  events: true,
  opportunities: true,
  updates: false,
};

const AuthContext = createContext<AuthContextValue | null>(null);

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * Simple local digest for offline/demo mode only.
 * Real password hashing (Argon2/PBKDF2) runs strictly on the Django backend (Stage 3/5).
 */
function localPreviewHash(value: string): string {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `demo_${(hash >>> 0).toString(16)}`;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<CitizenUser | null>(() =>
    safeReadJson<CitizenUser | null>(SESSION_KEY, null)
  );
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPreferences>(() =>
    safeReadJson<NotificationPreferences>(PREFS_KEY, DEFAULT_PREFS)
  );

  useEffect(() => {
    try {
      if (user) {
        window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
      } else {
        window.localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // Ignore private browsing quota errors
    }
  }, [user]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PREFS_KEY, JSON.stringify(notificationPrefs));
    } catch {
      // Ignore private browsing quota errors
    }
  }, [notificationPrefs]);

  const register = useCallback(
    (payload: { name: string; email: string; password: string; phone?: string }) => {
      const name = payload.name.trim();
      const email = payload.email.trim().toLowerCase();
      const phone = payload.phone?.trim() || undefined;

      if (name.length < 2) {
        return { ok: false, error: 'Informe seu nome completo.' };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { ok: false, error: 'Informe um e-mail válido.' };
      }
      if (payload.password.length < 6) {
        return { ok: false, error: 'A senha deve ter pelo menos 6 caracteres.' };
      }

      const accounts = safeReadJson<StoredAccount[]>(ACCOUNTS_KEY, []);
      if (accounts.some((acc) => acc.email === email)) {
        return { ok: false, error: 'Já existe uma conta cadastrada com este e-mail.' };
      }

      const created: StoredAccount = {
        id: `cit-${Date.now()}`,
        name,
        email,
        phone,
        passwordHash: localPreviewHash(payload.password),
        createdAt: new Date().toISOString(),
      };

      window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([...accounts, created]));
      setUser({
        id: created.id,
        name: created.name,
        email: created.email,
        phone: created.phone,
        createdAt: created.createdAt,
        syncMode: 'local_preview',
      });
      return { ok: true };
    },
    []
  );

  const login = useCallback((rawEmail: string, password: string) => {
    const email = rawEmail.trim().toLowerCase();
    if (!email || !password) {
      return { ok: false, error: 'Preencha e-mail e senha para entrar.' };
    }
    const accounts = safeReadJson<StoredAccount[]>(ACCOUNTS_KEY, []);
    const match = accounts.find(
      (acc) => acc.email === email && acc.passwordHash === localPreviewHash(password)
    );
    if (!match) {
      return { ok: false, error: 'E-mail ou senha incorretos.' };
    }
    setUser({
      id: match.id,
      name: match.name,
      email: match.email,
      phone: match.phone,
      createdAt: match.createdAt,
      syncMode: 'local_preview',
    });
    return { ok: true };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    (payload: { name: string; phone?: string }) => {
      if (!user) return { ok: false, error: 'Usuário não autenticado.' };
      const name = payload.name.trim();
      const phone = payload.phone?.trim() || undefined;
      if (name.length < 2) {
        return { ok: false, error: 'Informe um nome válido.' };
      }

      const accounts = safeReadJson<StoredAccount[]>(ACCOUNTS_KEY, []);
      const updatedAccounts = accounts.map((acc) =>
        acc.id === user.id ? { ...acc, name, phone } : acc
      );
      window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(updatedAccounts));
      setUser((prev) => (prev ? { ...prev, name, phone } : null));
      return { ok: true };
    },
    [user]
  );

  const deleteAccount = useCallback(() => {
    if (!user) return;
    const accounts = safeReadJson<StoredAccount[]>(ACCOUNTS_KEY, []);
    const remaining = accounts.filter((acc) => acc.id !== user.id);
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(remaining));
    setUser(null);
  }, [user]);

  const updateNotificationPrefs = useCallback((next: Partial<NotificationPreferences>) => {
    setNotificationPrefs((prev) => ({ ...prev, ...next }));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      notificationPrefs,
      register,
      login,
      logout,
      updateProfile,
      deleteAccount,
      updateNotificationPrefs,
    }),
    [user, notificationPrefs, register, login, logout, updateProfile, deleteAccount, updateNotificationPrefs]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
