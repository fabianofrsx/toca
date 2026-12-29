export const API_BASE_URL =
  import.meta.env?.VITE_API_BASE_URL !== undefined
    ? String(import.meta.env.VITE_API_BASE_URL)
    : import.meta.env?.PROD
      ? ''
      : 'http://localhost:8000';

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  token?: string | null;
  tenantSlug?: string | null;
}

export class ApiError extends Error {
  status: number;
  payload: unknown;

  constructor(message: string, status: number, payload?: unknown) {
    super(message);
    this.status = status;
    this.payload = payload;
  }
}

const SESSION_KEY = 'toca:admin_session:v1';
let refreshing: Promise<string | null> | null = null;

/** Troca o token vencido (2h) usando o refresh; sem sucesso, encerra a sessão. */
async function refreshAccessToken(): Promise<string | null> {
  try {
    const session = JSON.parse(window.localStorage.getItem(SESSION_KEY) || 'null');
    if (!session?.refreshToken) return null;
    const res = await fetch(`${API_BASE_URL}/api/v1/auth/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh: session.refreshToken }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    session.accessToken = data.access;
    if (data.refresh) session.refreshToken = data.refresh;
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return data.access as string;
  } catch {
    return null;
  }
}

function currentToken(fallback: string): string {
  try {
    return JSON.parse(window.localStorage.getItem(SESSION_KEY) || 'null')?.accessToken || fallback;
  } catch {
    return fallback;
  }
}

function errorMessage(data: unknown, status: number): string {
  if (data && typeof data === 'object') {
    const record = data as Record<string, unknown>;
    if (record.detail) return String(record.detail);
    const fields = Object.entries(record).map(([key, value]) => `${key}: ${([] as unknown[]).concat(value).join(' ')}`);
    if (fields.length) return fields.join(' | ');
  }
  if (status === 413) return 'Arquivo grande demais. Envie uma imagem menor.';
  return `Erro na API (${status})`;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}, retried = false): Promise<T> {
  const headers: Record<string, string> = {};
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  if (options.token) {
    headers['Authorization'] = `Bearer ${currentToken(options.token)}`;
  }
  if (options.tenantSlug) {
    headers['X-Tenant-Slug'] = options.tenantSlug;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method || 'GET',
    headers,
    body:
      options.body === undefined
        ? undefined
        : options.body instanceof FormData
          ? options.body
          : JSON.stringify(options.body),
  });

  if (response.status === 401 && options.token && !retried) {
    refreshing = refreshing || refreshAccessToken().finally(() => { refreshing = null; });
    if (await refreshing) return apiRequest<T>(path, options, true);
    window.localStorage.removeItem(SESSION_KEY);
    window.location.assign(`${import.meta.env.BASE_URL}login`);
  }

  const text = await response.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    throw new ApiError(errorMessage(data, response.status), response.status, data);
  }

  return data as T;
}

export function extractList<T>(data: { results?: T[] } | T[]): T[] {
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.results) ? data.results : [];
}
