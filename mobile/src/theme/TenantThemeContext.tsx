import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AppConfiguration, HomeSectionKey, ModuleKey, Municipality } from '../types/domain';
import {
  DEFAULT_APP_CONFIG,
  DEFAULT_MUNICIPALITY,
} from '../data/uniaoDosPalmaresDemo';
import { mobileApiRequest } from '../services/api';

interface TenantThemeContextValue {
  municipality: Municipality;
  config: AppConfiguration;
  isModuleEnabled: (moduleKey: ModuleKey) => boolean;
  homeSections: HomeSectionKey[];
  setAccentOverride: (hexColor: string) => void;
}

const TenantThemeContext = createContext<TenantThemeContextValue | null>(null);

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(37, 99, 235, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function darkenHex(hex: string, amount = 22): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#1D4ED8';
  const clamp = (v: number) => Math.max(0, Math.min(255, v));
  const r = clamp(parseInt(clean.slice(0, 2), 16) - amount);
  const g = clamp(parseInt(clean.slice(2, 4), 16) - amount);
  const b = clamp(parseInt(clean.slice(4, 6), 16) - amount);
  return `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

export const TenantThemeProvider: React.FC<{
  children: React.ReactNode;
  initialMunicipality?: Municipality;
  initialConfig?: AppConfiguration;
}> = ({
  children,
  initialMunicipality = DEFAULT_MUNICIPALITY,
  initialConfig = DEFAULT_APP_CONFIG,
}) => {
  const [municipality, setMunicipality] = useState<Municipality>(initialMunicipality);
  const [config, setConfig] = useState<AppConfiguration>(initialConfig);

  useEffect(() => {
    if (typeof window === 'undefined' || navigator.userAgent.toLowerCase().includes('jsdom')) {
      return;
    }
    mobileApiRequest<{
      id: string;
      name: string;
      slug: string;
      state: string;
      logo_text?: string;
      primary_color?: string;
      secondary_color?: string;
      active?: boolean;
      is_demo?: boolean;
      app_config?: {
        app_name?: string;
        tagline?: string;
        splash_bg_color?: string;
        enabled_modules?: ModuleKey[];
        home_sections?: HomeSectionKey[];
        allow_ads?: boolean;
      };
    }>('/api/v1/public/config/')
      .then((data) => {
        setMunicipality({
          id: data.id,
          name: data.name,
          slug: data.slug,
          state: data.state,
          logoText: data.logo_text || 'UP',
          primaryColor: data.primary_color || '#2563EB',
          secondaryColor: data.secondary_color || '#16A36A',
          active: data.active ?? true,
          isDemo: Boolean(data.is_demo),
        });
        if (data.app_config) {
          setConfig({
            municipalityId: data.id,
            appName: data.app_config.app_name || `TOCA ${data.name}`,
            tagline: data.app_config.tagline || 'Sua cidade em um só lugar',
            splashBgColor: data.app_config.splash_bg_color || data.primary_color || '#2563EB',
            enabledModules: data.app_config.enabled_modules?.length
              ? data.app_config.enabled_modules
              : initialConfig.enabledModules,
            homeSections: data.app_config.home_sections?.length
              ? data.app_config.home_sections
              : initialConfig.homeSections,
            allowAds: data.app_config.allow_ads ?? true,
          });
        }
      })
      .catch(() => {
        // Keep initial white-label config offline
      });
  }, [initialConfig.enabledModules, initialConfig.homeSections]);

  useEffect(() => {
    const root = document.documentElement;
    const primary = municipality.primaryColor || '#2563EB';
    root.style.setProperty('--toca-accent', primary);
    root.style.setProperty('--toca-accent-hover', darkenHex(primary));
    root.style.setProperty('--toca-accent-soft', hexToRgba(primary, 0.1));
    root.style.setProperty('--toca-accent-border', hexToRgba(primary, 0.28));
    root.style.setProperty('--ion-color-primary', primary);
  }, [municipality.primaryColor]);

  const value = useMemo<TenantThemeContextValue>(
    () => ({
      municipality,
      config,
      isModuleEnabled: (moduleKey: ModuleKey) => config.enabledModules.includes(moduleKey),
      homeSections: config.homeSections,
      setAccentOverride: (hexColor: string) =>
        setMunicipality((prev) => ({ ...prev, primaryColor: hexColor })),
    }),
    [municipality, config]
  );

  return (
    <TenantThemeContext.Provider value={value}>
      {children}
    </TenantThemeContext.Provider>
  );
};

export function useTenantTheme(): TenantThemeContextValue {
  const ctx = useContext(TenantThemeContext);
  if (!ctx) {
    throw new Error('useTenantTheme must be used within TenantThemeProvider');
  }
  return ctx;
}
