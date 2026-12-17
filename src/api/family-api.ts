import { supabase } from '@/lib/supabase';
import type { Profile, Reader } from '@/domain/types';

import { unwrap } from './errors';

export async function getProfile(): Promise<Profile> {
  return unwrap(await supabase.from('profiles').select('id, full_name, plan').single());
}

export async function listReaders(): Promise<Reader[]> {
  return unwrap(await supabase.from('readers').select('*').order('created_at'));
}

export async function createReader(input: { parentId: string; name: string; birthYear: number; color: string }): Promise<Reader> {
  return unwrap(
    await supabase
      .from('readers')
      .insert({
        parent_id: input.parentId,
        display_name: input.name.trim(),
        birth_year: input.birthYear,
        avatar: { color: input.color },
      })
      .select('*')
      .single(),
  );
}

export async function updateReaderSettings(
  readerId: string,
  settings: Partial<Pick<Reader, 'display_name' | 'birth_year' | 'avatar' | 'daily_limit_minutes' | 'bedtime_start' | 'bedtime_end'>>,
): Promise<void> {
  unwrap(await supabase.from('readers').update(settings).eq('id', readerId));
}

/** Borra el perfil de un hijo y todo su avance. */
export async function deleteReader(readerId: string): Promise<void> {
  unwrap(await supabase.from('readers').delete().eq('id', readerId));
}

export async function updateFullName(fullName: string): Promise<void> {
  const profile = await getProfile();
  unwrap(await supabase.from('profiles').update({ full_name: fullName.trim() }).eq('id', profile.id));
}

export async function setParentPin(pin: string): Promise<void> {
  unwrap(await supabase.rpc('set_parent_pin', { new_pin: pin }));
}

export async function hasParentPin(): Promise<boolean> {
  return unwrap(await supabase.rpc('has_parent_pin'));
}
