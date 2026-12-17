import { Check, Gift, Plus, X } from 'lucide-react';
import { useState } from 'react';

import { friendlyError } from '@/api/errors';
import { listBooks } from '@/api/library-api';
import { cancelMission, decideExtension, deliverReward, listExtensionRequests, listMissions, listRewards } from '@/api/missions-api';
import { dueLabel } from '@/domain/stats';
import type { Mission } from '@/domain/types';
import { useFamily } from '@/family/FamilyProvider';
import { useLoad } from '@/hooks/use-load';
import { Button, ButtonLink } from '@/ui/Button';
import { ConfirmDialog } from '@/ui/ConfirmDialog';
import { EmptyState, ErrorState, Loading, Notice } from '@/ui/States';

const FINISHED_LABEL = { cumplida: 'Cumplida', vencida: 'Vencida', cancelada: 'Cancelada', activa: 'Activa' } as const;

export function MissionsPage() {
  const { readers } = useFamily();
  const readerName = (id: string) => readers.find((reader) => reader.id === id)?.display_name ?? 'Lector';
  const [busy, setBusy] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [toCancel, setToCancel] = useState<Mission | null>(null);

  const { data, loading, error, reload } = useLoad(async () => {
    const [missions, requests, rewards, books] = await Promise.all([listMissions(), listExtensionRequests(), listRewards(), listBooks()]);
    return { missions, requests, rewards, books: new Map(books.map((book) => [book.id, book.title])) };
  }, []);

  const run = async (key: string, action: () => Promise<void>) => {
    setBusy(key);
    setActionError(null);
    try {
      await action();
      await reload();
    } catch (caught) {
      setActionError(friendlyError(caught));
    } finally {
      setBusy(null);
    }
  };

  if (loading && !data) return <Loading />;
  if (error || !data) return <ErrorState message={error ?? 'Sin datos'} onRetry={reload} />;

  const missionById = new Map(data.missions.map((mission) => [mission.id, mission]));
  const active = data.missions.filter((mission) => mission.status === 'activa');
  const finished = data.missions.filter((mission) => mission.status !== 'activa');
  const toDeliver = data.rewards.filter((reward) => reward.status === 'ganada');
  const rewardTitle = (id: string | null) => data.rewards.find((reward) => reward.id === id)?.title;

  return (
    <div className="page">
      <header className="page__header">
        <div>
          <p className="eyebrow">Misiones y premios</p>
          <h1>Retos de lectura</h1>
          <p className="muted">Propón un libro y un capítulo meta. Al cumplirlo, tu hijo gana puntos y el premio que elijas.</p>
        </div>
        {readers.length > 0 ? (
          <ButtonLink to="/misiones/nueva" icon={<Plus size={18} aria-hidden="true" />}>
            Nueva misión
          </ButtonLink>
        ) : null}
      </header>

      {actionError ? <Notice tone="error">{actionError}</Notice> : null}

      {data.requests.length > 0 ? (
        <section className="card">
          <h2>Piden más tiempo</h2>
          <ul className="mission-list">
            {data.requests.map((request) => {
              const mission = missionById.get(request.mission_id);
              return (
                <li key={request.id}>
                  <span>
                    <strong>
                      {mission ? readerName(mission.reader_id) : 'Tu hijo'} pide {request.extra_days}{' '}
                      {request.extra_days === 1 ? 'día' : 'días'} más
                    </strong>
                    <span className="muted small">
                      {mission?.title ?? 'Misión'}
                      {request.message ? ` · “${request.message}”` : ''}
                    </span>
                  </span>
                  <span className="row-actions">
                    <Button
                      variant="secondary"
                      icon={<Check size={16} aria-hidden="true" />}
                      loading={busy === `ok-${request.id}`}
                      onClick={() => run(`ok-${request.id}`, () => decideExtension(request.id, true))}
                    >
                      Aprobar
                    </Button>
                    <Button
                      variant="ghost"
                      icon={<X size={16} aria-hidden="true" />}
                      loading={busy === `no-${request.id}`}
                      onClick={() => run(`no-${request.id}`, () => decideExtension(request.id, false))}
                    >
                      Rechazar
                    </Button>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {toDeliver.length > 0 ? (
        <section className="card">
          <h2>Premios por entregar</h2>
          <ul className="mission-list">
            {toDeliver.map((reward) => (
              <li key={reward.id}>
                <span>
                  <strong>
                    <Gift size={16} aria-hidden="true" className="icon--berry" /> {reward.title}
                  </strong>
                  <span className="muted small">Lo ganó {readerName(reward.reader_id)}</span>
                </span>
                <Button
                  variant="secondary"
                  loading={busy === `gift-${reward.id}`}
                  onClick={() => run(`gift-${reward.id}`, () => deliverReward(reward.id))}
                >
                  Ya se lo di
                </Button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="card">
        <h2>Activas</h2>
        {active.length === 0 ? (
          <EmptyState title="No hay misiones activas">
            {readers.length === 0 ? 'Primero agrega a tu hijo en “Mis hijos”.' : 'Crea una para darle un reto con premio.'}
          </EmptyState>
        ) : (
          <ul className="mission-list">
            {active.map((mission) => (
              <li key={mission.id}>
                <span>
                  <strong>{mission.title}</strong>
                  <span className="muted small">
                    {readerName(mission.reader_id)} · {data.books.get(mission.book_id) ?? 'Libro'} hasta el capítulo {mission.to_chapter} · +
                    {mission.bonus_points} puntos
                    {rewardTitle(mission.reward_id) ? ` · premio: ${rewardTitle(mission.reward_id)}` : ''}
                  </span>
                </span>
                <span className="row-actions">
                  <span className="badge badge--activa">{dueLabel(mission.due_on)}</span>
                  <Button variant="ghost" onClick={() => setToCancel(mission)}>
                    Quitar
                  </Button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {finished.length > 0 ? (
        <section className="card">
          <h2>Historial</h2>
          <ul className="mission-list">
            {finished.slice(0, 20).map((mission) => (
              <li key={mission.id}>
                <span>
                  <strong>{mission.title}</strong>
                  <span className="muted small">
                    {readerName(mission.reader_id)} · {data.books.get(mission.book_id) ?? 'Libro'}
                  </span>
                </span>
                <span className={`badge badge--${mission.status}`}>{FINISHED_LABEL[mission.status]}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <ConfirmDialog
        open={toCancel !== null}
        title="¿Quitar esta misión?"
        confirmLabel="Quitar misión"
        danger
        loading={busy === 'cancel'}
        onClose={() => setToCancel(null)}
        onConfirm={() => {
          const mission = toCancel;
          if (!mission) return;
          run('cancel', () => cancelMission(mission)).then(() => setToCancel(null));
        }}
      >
        Desaparece de la app de tu hijo. Si tenía un premio que aún no ganó, también se borra.
      </ConfirmDialog>
    </div>
  );
}
