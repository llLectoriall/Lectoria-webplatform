import { comprehension, dueLabel, minutesByDay, sessionMinutes } from '../stats';

const today = new Date(2026, 11, 17);

describe('stats', () => {
  it('groups minutes by the last seven days', () => {
    const days = minutesByDay(
      [
        { reader_id: 'r', book_id: 'b', minutes: 10, read_on: '2026-12-17' },
        { reader_id: 'r', book_id: 'b', minutes: 5, read_on: '2026-12-17' },
        { reader_id: 'r', book_id: 'b', minutes: 8, read_on: '2026-12-11' },
        { reader_id: 'r', book_id: 'b', minutes: 30, read_on: '2026-12-01' },
      ],
      today,
    );
    expect(days).toHaveLength(7);
    expect(days[6]).toMatchObject({ date: '2026-12-17', minutes: 15, label: 'J' });
    expect(days[0]).toMatchObject({ date: '2026-12-11', minutes: 8 });
  });

  it('computes comprehension', () => {
    expect(comprehension([])).toBeNull();
    expect(comprehension([{ is_correct: true }, { is_correct: false }, { is_correct: true }])).toBe(67);
  });

  it('keeps session minutes between 1 and 120', () => {
    expect(sessionMinutes(0, 10_000)).toBe(1);
    expect(sessionMinutes(0, 12 * 60_000)).toBe(12);
    expect(sessionMinutes(0, 500 * 60_000)).toBe(120);
  });

  it('describes due dates', () => {
    expect(dueLabel('2026-12-17', today)).toBe('Vence hoy');
    expect(dueLabel('2026-12-18', today)).toBe('Vence mañana');
    expect(dueLabel('2026-12-20', today)).toBe('Quedan 3 días');
    expect(dueLabel('2026-12-10', today)).toBe('Venció');
  });
});
