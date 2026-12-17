export type Plan = 'explorador' | 'familiar' | 'familiar_plus';
export type BookWorld = 'aventura' | 'fantasia' | 'animales' | 'misterio' | 'ciencia' | 'poesia';

export interface Profile {
  id: string;
  full_name: string;
  plan: Plan;
}

export interface Reader {
  id: string;
  parent_id: string;
  display_name: string;
  birth_year: number;
  avatar: { color?: string };
  daily_limit_minutes: number;
  bedtime_start: string;
  bedtime_end: string;
  points: number;
  gems: number;
  streak_days: number;
  last_read_on: string | null;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  summary: string;
  world: BookWorld;
  age_min: number;
  age_max: number;
  license: string;
  attribution: string;
  cover_url: string | null;
}

export interface Chapter {
  id: string;
  book_id: string;
  position: number;
  title: string;
  content: string;
  word_count: number;
}

export interface QuizQuestion {
  id: string;
  chapter_id: string;
  prompt: string;
  options: string[];
  hint: string;
}

export interface ReadingProgress {
  reader_id: string;
  book_id: string;
  current_chapter: number;
  finished_at: string | null;
  updated_at: string;
}

export interface ReadingSession {
  reader_id: string;
  book_id: string;
  minutes: number;
  read_on: string;
}

export interface Mission {
  id: string;
  reader_id: string;
  book_id: string;
  title: string;
  to_chapter: number;
  due_on: string;
  bonus_points: number;
  reward_id: string | null;
  status: 'activa' | 'cumplida' | 'vencida' | 'cancelada';
}

export interface Reward {
  id: string;
  reader_id: string;
  title: string;
  status: 'pendiente' | 'ganada' | 'entregada';
}

export interface ExtensionRequest {
  id: string;
  mission_id: string;
  extra_days: number;
  message: string;
  status: 'pendiente' | 'aprobada' | 'rechazada';
}

export interface StoreItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  kind: 'gafas' | 'sombrero' | 'bufanda' | 'capa' | 'fondo';
  price_points: number;
  price_gems: number;
}

export interface ScreenStatus {
  minutes_today: number;
  daily_limit: number;
  remaining: number;
  resting: boolean;
  can_read: boolean;
}

export interface ReadingResult {
  points_awarded: number;
  gems_awarded: number;
  streak_days: number;
  book_finished: boolean;
  completed_missions: string[];
  screen: ScreenStatus;
}

export interface AnswerResult {
  correct: boolean;
  points_awarded: number;
  hint: string | null;
}

export interface ToriMessage {
  id: number;
  role: 'lector' | 'tori';
  content: string;
  created_at: string;
}

export interface Subscription {
  id: string;
  plan: Exclude<Plan, 'explorador'>;
  status: 'pendiente' | 'activa' | 'pausada' | 'cancelada';
  amount: number;
  next_payment_at: string | null;
  created_at: string;
}
