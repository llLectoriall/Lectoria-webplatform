import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { friendlyError } from '@/api/errors';

interface LoadState<T> {
  data: T | undefined;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

/**
 * Carga datos al montar la página y cada vez que cambian `deps`.
 * Si llega una respuesta vieja (de antes de cambiar `deps`), se descarta.
 */
export function useLoad<T>(loader: () => Promise<T>, deps: unknown[]): LoadState<T> {
  const [data, setData] = useState<T>();
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const key = JSON.stringify(deps);
  const loaderRef = useRef(loader);
  const latestKey = useRef(key);

  useLayoutEffect(() => {
    loaderRef.current = loader;
  });

  const run = useCallback(async (forKey: string) => {
    try {
      const result = await loaderRef.current();
      if (forKey !== latestKey.current) return;
      setError(null);
      setData(result);
    } catch (caught) {
      if (forKey === latestKey.current) setError(friendlyError(caught));
    } finally {
      if (forKey === latestKey.current) setLoadedKey(forKey);
    }
  }, []);

  useEffect(() => {
    latestKey.current = key;
    // Carga desde Supabase (sistema externo); el estado se actualiza al llegar la respuesta.
    // oxlint-disable-next-line react/set-state-in-effect
    run(key);
  }, [run, key]);

  const reload = useCallback(() => run(latestKey.current), [run]);

  return { data, loading: loadedKey !== key, error, reload };
}
