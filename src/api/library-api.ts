import { supabase } from '@/lib/supabase';
import type { Book, ReadingProgress } from '@/domain/types';

import { unwrap } from './errors';

const BOOK_FIELDS = 'id, title, author, summary, world, age_min, age_max, license, attribution, cover_url';

export async function listBooks(): Promise<Book[]> {
  return unwrap(await supabase.from('books').select(BOOK_FIELDS).order('title'));
}

export async function listChapterTitles(bookId: string): Promise<{ position: number; title: string }[]> {
  return unwrap(await supabase.from('book_chapters').select('position, title').eq('book_id', bookId).order('position'));
}

export async function listProgress(readerId: string): Promise<ReadingProgress[]> {
  return unwrap(
    await supabase.from('reading_progress').select('*').eq('reader_id', readerId).order('updated_at', { ascending: false }),
  );
}
