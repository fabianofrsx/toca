import { useCallback, useEffect, useState } from 'react';
import { useAdminAuth } from './useAdminAuth';
import { apiRequest, extractList } from '../services/api';

export type Item = { id: string; [key: string]: any };

/** Dados da prévia demonstrativa: vivem só enquanto a página está aberta. */
const demoStore = new Map<string, Item[]>();

export function useApi() {
  const { session } = useAdminAuth();
  const live = session?.mode === 'api' && Boolean(session.accessToken);
  const request = useCallback(
    <T,>(path: string, method: 'GET' | 'POST' | 'PATCH' | 'DELETE' = 'GET', body?: unknown) =>
      apiRequest<T>(path, { method, body, token: session?.accessToken, tenantSlug: session?.tenantSlug }),
    [session?.accessToken, session?.tenantSlug]
  );
  return { live, request, session };
}

/**
 * Lista, cria, altera e exclui registros de um endpoint.
 * Com login real tudo vai para o servidor; na prévia, fica na memória.
 */
export function useCollection<T extends { id: string } = Item>(endpoint: string, demo: T[] = []) {
  const { live, request } = useApi();
  const [items, setItems] = useState<T[]>(() => (live ? [] : ((demoStore.get(endpoint) as T[]) ?? demo)));
  const [loading, setLoading] = useState(live);
  const [error, setError] = useState('');

  const setDemo = useCallback(
    (update: (prev: T[]) => T[]) => {
      const next = update((demoStore.get(endpoint) as T[]) ?? demo);
      demoStore.set(endpoint, next as unknown as Item[]);
      setItems(next);
    },
    [endpoint, demo]
  );

  const reload = useCallback(async () => {
    if (!live) return;
    try {
      const all: T[] = [];
      for (let page = 1; page <= 50; page += 1) {
        const data = await request<{ results?: T[]; next?: string | null } | T[]>(
          page === 1 ? endpoint : `${endpoint}?page=${page}`
        );
        all.push(...extractList<T>(data));
        if (Array.isArray(data) || !data?.next) break;
      }
      setItems(all);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível carregar os dados.');
    } finally {
      setLoading(false);
    }
  }, [live, request, endpoint]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const save = async (body: Record<string, unknown> | FormData, id?: string) => {
    if (live) {
      await request(id ? `${endpoint}${id}/` : endpoint, id ? 'PATCH' : 'POST', body);
      await reload();
      return;
    }
    const data = body instanceof FormData ? Object.fromEntries(body.entries()) : body;
    setDemo((prev) =>
      id
        ? prev.map((item) => (item.id === id ? { ...item, ...data } : item))
        : [{ id: `demo-${Date.now()}`, ...data } as unknown as T, ...prev]
    );
  };

  const remove = async (id: string) => {
    if (live) {
      await request(`${endpoint}${id}/`, 'DELETE');
      await reload();
      return;
    }
    setDemo((prev) => prev.filter((item) => item.id !== id));
  };

  /** Ações do servidor como publicar, arquivar, aprovar e rejeitar. */
  const act = async (id: string, action: string, demoPatch: Partial<T>) => {
    setError('');
    try {
      if (live) {
        await request(`${endpoint}${id}/${action}/`, 'POST');
        await reload();
      } else {
        setDemo((prev) => prev.map((item) => (item.id === id ? { ...item, ...demoPatch } : item)));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível concluir a ação.');
    }
  };

  return { items, loading, error, live, save, remove, act, reload };
}
