import { BookOpen, Brain, Flame, Gem, Settings, Star } from 'lucide-react';
import { Link, useParams } from 'react-router';

import { listBooks, listProgress } from '@/api/library-api';
import { listMissions } from '@/api/missions-api';
import { getScreenStatus, listAttempts, listRecentSessions } from '@/api/reading-api';
import { ageFromBirthYear } from '@/domain/age';
import { comprehension, dueLabel, minutesByDay, toIsoDate } from '@/domain/stats';
import { useFamily } from '@/family/FamilyProvider';
import { useLoad } from '@/hooks/use-load';
import { Avatar } from '@/ui/Avatar';
import { ButtonLink } from '@/ui/Button';
import { EmptyState, ErrorState, Loading } from '@/ui/States';
import { WeekChart } from '@/ui/WeekChart';

const MISSION_STATUS = { activa: 'Activa', cumplida: 'Cumplida', vencida: 'Vencida', cancelada: 'Cancelada' } as const;

export function ReaderPage() {
  const { id = '' } = useParams();
  const { readers, loading: familyLoading } = useFamily();
  const reader = readers.find((entry) => entry.id === id);

  const { data, loading, error, reload } = useLoad(async () => {
    const since = new Date();
    since.setDate(since.getDate() - 6);
    const [sessions, attempts, progress, missions, books, screen] = await Promise.all([
      listRecentSessions(toIsoDate(since), id),
      listAttempts(id),
      listProgress(id),
      listMissions(id),
      listBooks(),
      getScreenStatus(id).catch(() => null),
    ]);
    return { sessions, attempts, progress, missions, books: new Map(books.map((book) => [book.id, book])), screen };
  }, [id]);

  if (familyLoading) return <Loading />;
  if (!reader) return <EmptyState title="No encontramos este lector" action={<ButtonLink to="/hijos">Volver</ButtonLink>} />;

  const score = data ? comprehension(data.attempts) : null;
  const week = data ? minutesByDay(data.sessions) : [];
  const weekTotal = week.reduce((sum, day) => sum + day.minutes, 0);

  return (
    <div className="page">
      <header className="page__header">
        <div className="reader-hero">
          <Avatar name={reader.display_name} color={reader.avatar?.color} size={72} />
          <div>
            <p className="eyebrow">{ageFromBirthYear(reader.birth_year)} años</p>
            <h1>{reader.display_name}</h1>
          </div>
        </div>
        <ButtonLink to={`/hijos/${reader.id}/ajustes`} variant="secondary" icon={<Settings size={18} aria-hidden="true" />}>
          Ajustes
        </ButtonLink>
      </header>

      <ul className="kpis">
        <li className="card kpi">
          <Flame className="icon--sun" aria-hidden="true" />
          <strong>{reader.streak_days}</strong>
          <span>días de racha</span>
        </li>
        <li className="card kpi">
          <Star className="icon--grape" aria-hidden="true" />
          <strong>{reader.points}</strong>
          <span>puntos</span>
        </li>
        <li className="card kpi">
          <Gem className="icon--berry" aria-hidden="true" />
          <strong>{reader.gems}</strong>
          <span>gemas</span>
        </li>
        <li className="card kpi">
          <Brain className="icon--leaf" aria-hidden="true" />
          <strong>{score === null ? '—' : `${score}%`}</strong>
          <span>comprensión en trivias</span>
        </li>
      </ul>

      {loading && !data ? <Loading /> : null}
      {error ? <ErrorState message={error} onRetry={reload} /> : null}

      {data ? (
        <div className="two-columns">
          <section className="card">
            <h2>Últimos 7 días</h2>
            <p className="muted">
              {weekTotal} minutos en total · límite de {reader.daily_limit_minutes} min al día
              {data.screen ? ` · hoy lleva ${data.screen.minutes_today} min` : ''}
            </p>
            <WeekChart days={week} />
          </section>

          <section className="card">
            <h2>Sus libros</h2>
            {data.progress.length === 0 ? (
              <p className="muted">Aún no empieza ningún libro. Ponle una misión para animarlo.</p>
            ) : (
              <ul className="book-list">
                {data.progress.slice(0, 6).map((entry) => {
                  const book = data.books.get(entry.book_id);
                  return (
                    <li key={entry.book_id}>
                      {book?.cover_url ? <img src={book.cover_url} alt="" loading="lazy" /> : <BookOpen aria-hidden="true" />}
                      <span>
                        <strong>{book?.title ?? 'Libro'}</strong>
                        <span className="muted small">
                          {entry.finished_at ? '¡Terminado!' : `Va en el capítulo ${entry.current_chapter}`}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="card span-2">
            <div className="section-head">
              <h2>Misiones</h2>
              <Link to={`/misiones/nueva?lector=${reader.id}`}>Nueva misión</Link>
            </div>
            {data.missions.length === 0 ? (
              <p className="muted">Sin misiones todavía.</p>
            ) : (
              <ul className="mission-list">
                {data.missions.map((mission) => (
                  <li key={mission.id}>
                    <span>
                      <strong>{mission.title}</strong>
                      <span className="muted small">
                        {data.books.get(mission.book_id)?.title ?? 'Libro'} · hasta el capítulo {mission.to_chapter}
                      </span>
                    </span>
                    <span className={`badge badge--${mission.status}`}>
                      {mission.status === 'activa' ? dueLabel(mission.due_on) : MISSION_STATUS[mission.status]}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      ) : null}
    </div>
  );
}
