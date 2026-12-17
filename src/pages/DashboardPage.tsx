import { Clock, Flame, Gift, Hourglass, Plus, Star } from 'lucide-react';
import { Link } from 'react-router';

import { listExtensionRequests, listRewards } from '@/api/missions-api';
import { getScreenStatus, listRecentSessions } from '@/api/reading-api';
import { ageFromBirthYear } from '@/domain/age';
import { canAddReader, planInfo } from '@/domain/plans';
import { minutesByDay, toIsoDate } from '@/domain/stats';
import type { ScreenStatus } from '@/domain/types';
import { useFamily } from '@/family/FamilyProvider';
import { useLoad } from '@/hooks/use-load';
import { Avatar } from '@/ui/Avatar';
import { ButtonLink } from '@/ui/Button';
import { EmptyState, ErrorState, Loading } from '@/ui/States';

function weekStart(): string {
  const date = new Date();
  date.setDate(date.getDate() - 6);
  return toIsoDate(date);
}

export function DashboardPage() {
  const { profile, readers, loading: familyLoading, error: familyError, refresh } = useFamily();
  const readerIds = readers.map((reader) => reader.id);

  const { data, loading, error, reload } = useLoad(async () => {
    const [sessions, requests, rewards, screens] = await Promise.all([
      listRecentSessions(weekStart()),
      listExtensionRequests(),
      listRewards(),
      Promise.all(readerIds.map((id) => getScreenStatus(id).catch(() => null))),
    ]);
    const screenByReader = new Map<string, ScreenStatus | null>(readerIds.map((id, index) => [id, screens[index]]));
    return { sessions, requests, rewardsToDeliver: rewards.filter((reward) => reward.status === 'ganada'), screenByReader };
  }, readerIds);

  if (familyLoading) return <Loading />;
  if (familyError) return <ErrorState message={familyError} onRetry={refresh} />;

  const firstName = profile?.full_name.split(' ')[0] ?? '';
  const plan = profile ? planInfo(profile.plan) : null;

  return (
    <div className="page">
      <header className="page__header">
        <div>
          <p className="eyebrow">Resumen de la familia</p>
          <h1>{firstName ? `Hola, ${firstName}` : 'Hola'}</h1>
        </div>
        {profile && canAddReader(profile.plan, readers.length) ? (
          <ButtonLink to="/hijos/nuevo" icon={<Plus size={18} aria-hidden="true" />}>
            Agregar hijo
          </ButtonLink>
        ) : null}
      </header>

      {readers.length === 0 ? (
        <EmptyState
          title="Agrega a tu primer lector"
          action={
            <ButtonLink to="/hijos/nuevo" icon={<Plus size={18} aria-hidden="true" />}>
              Agregar hijo
            </ButtonLink>
          }
        >
          Crea su perfil para seguir su lectura, ponerle misiones y cuidar su tiempo de pantalla.
        </EmptyState>
      ) : null}

      {loading && !data ? <Loading /> : null}
      {error ? <ErrorState message={error} onRetry={reload} /> : null}

      {data && (data.requests.length > 0 || data.rewardsToDeliver.length > 0) ? (
        <section className="alerts" aria-label="Pendientes">
          {data.requests.length > 0 ? (
            <Link to="/misiones" className="alert alert--sun">
              <Hourglass size={22} aria-hidden="true" />
              <span>
                <strong>
                  {data.requests.length === 1 ? '1 pedido de más tiempo' : `${data.requests.length} pedidos de más tiempo`}
                </strong>{' '}
                {data.requests.length === 1 ? 'espera' : 'esperan'} tu respuesta
              </span>
            </Link>
          ) : null}
          {data.rewardsToDeliver.length > 0 ? (
            <Link to="/misiones" className="alert alert--berry">
              <Gift size={22} aria-hidden="true" />
              <span>
                <strong>{data.rewardsToDeliver.length === 1 ? '1 premio ganado' : `${data.rewardsToDeliver.length} premios ganados`}</strong>{' '}
                por entregar
              </span>
            </Link>
          ) : null}
        </section>
      ) : null}

      {data ? (
        <section className="reader-grid">
          {readers.map((reader) => {
            const week = minutesByDay(data.sessions.filter((session) => session.reader_id === reader.id));
            const weekTotal = week.reduce((sum, day) => sum + day.minutes, 0);
            const screen = data.screenByReader.get(reader.id);
            const todayPercent = screen ? Math.min(100, Math.round((screen.minutes_today / Math.max(1, screen.daily_limit)) * 100)) : 0;
            return (
              <Link key={reader.id} to={`/hijos/${reader.id}`} className="card reader-card">
                <div className="reader-card__head">
                  <Avatar name={reader.display_name} color={reader.avatar?.color} />
                  <div>
                    <h2>{reader.display_name}</h2>
                    <p className="muted">{ageFromBirthYear(reader.birth_year)} años</p>
                  </div>
                </div>
                <ul className="stat-row">
                  <li>
                    <Flame size={18} aria-hidden="true" className="icon--sun" />
                    <strong>{reader.streak_days}</strong> días de racha
                  </li>
                  <li>
                    <Star size={18} aria-hidden="true" className="icon--grape" />
                    <strong>{reader.points}</strong> puntos
                  </li>
                  <li>
                    <Clock size={18} aria-hidden="true" className="icon--sky" />
                    <strong>{weekTotal}</strong> min esta semana
                  </li>
                </ul>
                {screen ? (
                  <div className="today">
                    <div className="today__label">
                      <span>Hoy</span>
                      <span>
                        {screen.minutes_today} de {screen.daily_limit} min
                      </span>
                    </div>
                    <div className="progress" role="progressbar" aria-valuenow={todayPercent} aria-valuemin={0} aria-valuemax={100}>
                      <span style={{ width: `${todayPercent}%` }} />
                    </div>
                    {screen.resting ? <p className="muted small">Ahora está en horario de descanso.</p> : null}
                  </div>
                ) : null}
              </Link>
            );
          })}
        </section>
      ) : null}

      {plan && profile?.plan === 'explorador' ? (
        <aside className="card upsell">
          <div>
            <h2>Desbloquea toda la biblioteca</h2>
            <p className="muted">Con el plan Familiar tus hijos leen sin límites de libros, desde S/ 9.90 al mes.</p>
          </div>
          <ButtonLink to="/plan">Ver planes</ButtonLink>
        </aside>
      ) : null}
    </div>
  );
}
