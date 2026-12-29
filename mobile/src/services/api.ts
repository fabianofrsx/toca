export const API_BASE_URL =
  (import.meta.env?.VITE_API_BASE_URL as string | undefined) ?? '';

export const TENANT_SLUG =
  (import.meta.env?.VITE_TENANT_SLUG as string | undefined) || 'uniao-dos-palmares';

export interface ApiOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  token?: string | null;
  tenantSlug?: string;
}

export async function mobileApiRequest<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const headers: Record<string, string> = {
    'X-Tenant-Slug': options.tenantSlug || TENANT_SLUG,
  };
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  if (options.token) {
    headers['Authorization'] = `Bearer ${options.token}`;
  }

  const base = API_BASE_URL.replace(/\/$/, '');
  const response = await fetch(`${base}${path}`, {
    method: options.method || 'GET',
    headers,
    body:
      options.body === undefined
        ? undefined
        : options.body instanceof FormData
          ? options.body
          : JSON.stringify(options.body),
  });

  const text = await response.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    const detail =
      (typeof data === 'object' && data && 'detail' in data && String((data as { detail: string }).detail)) ||
      `HTTP ${response.status}`;
    throw new Error(detail);
  }

  return data as T;
}

export function trackAnalyticsEvent(
  eventType:
    | 'page_view'
    | 'view_business'
    | 'view_offer'
    | 'view_event'
    | 'view_post'
    | 'view_opportunity'
    | 'click_whatsapp'
    | 'click_maps'
    | 'click_external',
  entityType = '',
  entityId = ''
): void {
  // Fire-and-forget non-blocking privacy-safe telemetry
  if (typeof fetch === 'undefined') return;
  mobileApiRequest('/api/v1/public/analytics/track/', {
    method: 'POST',
    body: {
      event_type: eventType,
      entity_type: entityType,
      entity_id: entityId,
    },
  }).catch(() => {
    // Never interrupt UX if analytics fails offline
  });
}

export async function registerFcmDeviceToken(
  token: string,
  preferences: Record<string, boolean>,
  authToken?: string | null
): Promise<void> {
  await mobileApiRequest('/api/v1/public/device-tokens/', {
    method: 'POST',
    token: authToken,
    body: {
      token,
      platform: 'android',
      preferences,
    },
  });
}
