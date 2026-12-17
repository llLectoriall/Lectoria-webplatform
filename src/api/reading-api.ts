import { supabase } from '@/lib/supabase';
import type { ReadingSession, ScreenStatus } from '@/domain/types';

import { unwrap } from './errors';

export async function getScreenStatus(readerId: string): Promise<ScreenStatus> {
  return unwrap(await supabase.rpc('screen_status', { reader: readerId }));
}

/** Sesiones de lectura de la familia (o de un lector) desde una fecha. */
export async function listRecentSessions(sinceIsoDate: string, readerId?: string): Promise<ReadingSession[]> {
  let query = supabase.from('reading_sessions').select('reader_id, book_id, minutes, read_on').gte('read_on', sinceIsoDate);
  if (readerId) query = query.eq('reader_id', readerId);
  return unwrap(await query);
}

export async function listAttempts(readerId: string): Promise<{ is_correct: boolean }[]> {
  return unwrap(
    await supabase.from('quiz_attempts').select('is_correct').eq('reader_id', readerId).order('created_at', { ascending: false }).limit(100),
  );
}
