import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { friendlyError } from '@/api/errors';
import { getProfile, listReaders } from '@/api/family-api';
import type { Profile, Reader } from '@/domain/types';

interface FamilyState {
  profile: Profile | null;
  readers: Reader[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const FamilyContext = createContext<FamilyState | null>(null);

/** Perfil del padre y lectores de la familia, compartidos por todas las páginas. */
export function FamilyProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [readers, setReaders] = useState<Reader[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const [nextProfile, nextReaders] = await Promise.all([getProfile(), listReaders()]);
      setProfile(nextProfile);
      setReaders(nextReaders);
      setError(null);
    } catch (caught) {
      setError(friendlyError(caught));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Carga inicial desde Supabase (sistema externo).
    // oxlint-disable-next-line react/set-state-in-effect
    refresh();
  }, [refresh]);

  const value = useMemo(() => ({ profile, readers, loading, error, refresh }), [profile, readers, loading, error, refresh]);
  return <FamilyContext.Provider value={value}>{children}</FamilyContext.Provider>;
}

// oxlint-disable-next-line react/only-export-components
export function useFamily(): FamilyState {
  const value = useContext(FamilyContext);
  if (!value) throw new Error('useFamily debe usarse dentro de FamilyProvider');
  return value;
}
