import type { ReadingSession } from './types';

const DAY_LABELS = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];

/** Minutos leídos en cada uno de los últimos 7 días, del más antiguo a hoy. */
export function minutesByDay(sessions: ReadingSession[], today = new Date()): { label: string; date: string; minutes: number }[] {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    return { label: DAY_LABELS[date.getDay()], date: toIsoDate(date), minutes: 0 };
  });
  for (const session of sessions) {
    const day = days.find((entry) => entry.date === session.read_on);
    if (day) day.minutes += session.minutes;
  }
  return days;
}

/** Porcentaje de respuestas correctas, redondeado. Sin intentos devuelve null. */
export function comprehension(attempts: { is_correct: boolean }[]): number | null {
  if (attempts.length === 0) return null;
  const correct = attempts.filter((attempt) => attempt.is_correct).length;
  return Math.round((correct / attempts.length) * 100);
}

/** Minutos que se registran para una sesión: entre 1 y 120. */
export function sessionMinutes(startedAt: number, endedAt: number): number {
  const minutes = Math.round((endedAt - startedAt) / 60000);
  return Math.min(120, Math.max(1, minutes));
}

export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function daysUntil(isoDate: string, today = new Date()): number {
  const [year, month, day] = isoDate.split('-').map(Number);
  const target = new Date(year, month - 1, day);
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((target.getTime() - start.getTime()) / 86400000);
}

export function dueLabel(isoDate: string, today = new Date()): string {
  const days = daysUntil(isoDate, today);
  if (days < 0) return 'Venció';
  if (days === 0) return 'Vence hoy';
  if (days === 1) return 'Vence mañana';
  return `Quedan ${days} días`;
}
