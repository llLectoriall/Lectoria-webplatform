import { supabase } from '@/lib/supabase';
import type { ExtensionRequest, Mission, Reward } from '@/domain/types';

import { unwrap } from './errors';

export async function listMissions(readerId?: string): Promise<Mission[]> {
  let query = supabase.from('missions').select('*').order('due_on');
  if (readerId) query = query.eq('reader_id', readerId);
  return unwrap(await query);
}

export async function createMission(input: {
  readerId: string;
  bookId: string;
  title: string;
  toChapter: number;
  dueOn: string;
  bonusPoints?: number;
  rewardTitle?: string;
}): Promise<void> {
  let rewardId: string | null = null;
  if (input.rewardTitle?.trim()) {
    const reward = unwrap(
      await supabase.from('rewards').insert({ reader_id: input.readerId, title: input.rewardTitle.trim() }).select('id').single(),
    ) as { id: string };
    rewardId = reward.id;
  }
  unwrap(
    await supabase.from('missions').insert({
      reader_id: input.readerId,
      book_id: input.bookId,
      title: input.title.trim(),
      to_chapter: input.toChapter,
      due_on: input.dueOn,
      bonus_points: input.bonusPoints ?? 50,
      reward_id: rewardId,
    }),
  );
}

/** Borra una misión activa y, si tenía un premio que aún no se ganó, también ese premio. */
export async function cancelMission(mission: { id: string; reward_id: string | null }): Promise<void> {
  unwrap(await supabase.from('missions').delete().eq('id', mission.id));
  if (mission.reward_id) {
    unwrap(await supabase.from('rewards').delete().eq('id', mission.reward_id).eq('status', 'pendiente'));
  }
}

export async function listRewards(readerId?: string): Promise<Reward[]> {
  let query = supabase.from('rewards').select('id, reader_id, title, status').order('created_at', { ascending: false });
  if (readerId) query = query.eq('reader_id', readerId);
  return unwrap(await query);
}

export async function deliverReward(rewardId: string): Promise<void> {
  unwrap(await supabase.rpc('deliver_reward', { reward: rewardId }));
}

export async function listExtensionRequests(): Promise<ExtensionRequest[]> {
  return unwrap(
    await supabase.from('extension_requests').select('*').eq('status', 'pendiente').order('created_at', { ascending: false }),
  );
}

export async function decideExtension(requestId: string, approve: boolean): Promise<void> {
  unwrap(await supabase.rpc('decide_extension', { request: requestId, approve }));
}
