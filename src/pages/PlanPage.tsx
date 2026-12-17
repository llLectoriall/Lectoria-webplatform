import { Check, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';

import { friendlyError } from '@/api/errors';
import { cancelSubscription, listSubscriptions, startSubscription } from '@/api/subscription-api';
import { formatPrice, PLANS } from '@/domain/plans';
import type { Plan } from '@/domain/types';
import { validateEmail } from '@/domain/validation';
import { useFamily } from '@/family/FamilyProvider';
import { useLoad } from '@/hooks/use-load';
import { useSession } from '@/session/SessionProvider';
import { Button } from '@/ui/Button';
import { ConfirmDialog } from '@/ui/ConfirmDialog';
import { Field } from '@/ui/Field';
import { ErrorState, Loading, Notice } from '@/ui/States';

type PaidPlan = Exclude<Plan, 'explorador'>;

const STATUS_LABEL = { pendiente: 'Esperando el pago', activa: 'Activa', pausada: 'Pausada', cancelada: 'Cancelada' } as const;

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Lima' }).format(new Date(iso));
}

export function PlanPage() {
  const { session } = useSession();
  const { profile, readers, refresh } = useFamily();
  const [params, setParams] = useSearchParams();
  const returnedFromPayment = params.get('pago') === 'listo';
  const [chosen, setChosen] = useState<PaidPlan | null>(null);
  const [payerEmail, setPayerEmail] = useState(session?.user.email ?? '');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [redirecting, setRedirecting] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelled, setCancelled] = useState(false);

  const subscriptions = useLoad(listSubscriptions, []);
  const reloadSubscriptions = subscriptions.reload;

  // Al volver de Mercado Pago, el aviso de pago puede tardar unos segundos: revisamos un par de veces.
  useEffect(() => {
    if (!returnedFromPayment) return;
    const timers = [4000, 10000, 20000].map((delay) =>
      window.setTimeout(() => {
        reloadSubscriptions();
        refresh();
      }, delay),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [returnedFromPayment, reloadSubscriptions, refresh]);

  if (!profile || (subscriptions.loading && !subscriptions.data)) return <Loading />;
  if (subscriptions.error) return <ErrorState message={subscriptions.error} onRetry={subscriptions.reload} />;

  const active = subscriptions.data?.find((subscription) => subscription.status === 'activa');
  const ending = subscriptions.data?.find(
    (subscription) => subscription.status === 'cancelada' && subscription.next_payment_at && new Date(subscription.next_payment_at) > new Date(),
  );

  const pay = async () => {
    if (!chosen) return;
    const problem = validateEmail(payerEmail);
    setEmailError(problem);
    if (problem) return;
    setRedirecting(true);
    setError(null);
    try {
      const url = await startSubscription(chosen, payerEmail);
      window.location.assign(url);
    } catch (caught) {
      setError(friendlyError(caught));
      setRedirecting(false);
    }
  };

  const cancel = async () => {
    setCancelling(true);
    setError(null);
    try {
      await cancelSubscription();
      setCancelled(true);
      await Promise.all([subscriptions.reload(), refresh()]);
    } catch (caught) {
      setError(friendlyError(caught));
    } finally {
      setCancelling(false);
      setConfirmCancel(false);
    }
  };

  return (
    <div className="page">
      <header className="page__header">
        <div>
          <p className="eyebrow">Plan y pagos</p>
          <h1>Elige cómo lee tu familia</h1>
          <p className="muted">Pagas cada mes con tarjeta de débito o crédito a través de Mercado Pago. Cancela cuando quieras.</p>
        </div>
      </header>

      {returnedFromPayment ? (
        <Notice tone="success">
          ¡Gracias! Estamos confirmando tu pago con Mercado Pago. Tu plan se actualiza en unos segundos.{' '}
          <button type="button" className="link-button" onClick={() => setParams({})}>
            Ocultar
          </button>
        </Notice>
      ) : null}
      {cancelled ? <Notice tone="success">Cancelamos tu suscripción. No se te cobrará de nuevo.</Notice> : null}
      {error ? <Notice tone="error">{error}</Notice> : null}

      {active ? (
        <section className="card current-plan">
          <div>
            <h2>Tu suscripción</h2>
            <p>
              {PLANS.find((plan) => plan.id === active.plan)?.name} · {formatPrice(Number(active.amount))} al mes ·{' '}
              <strong>{STATUS_LABEL[active.status]}</strong>
            </p>
            {active.next_payment_at ? <p className="muted small">Próximo cobro: {formatDate(active.next_payment_at)}</p> : null}
          </div>
          <Button variant="ghost" onClick={() => setConfirmCancel(true)}>
            Cancelar suscripción
          </Button>
        </section>
      ) : null}
      {!active && ending?.next_payment_at ? (
        <Notice tone="info">
          Cancelaste tu suscripción. Mantienes tu plan hasta el {formatDate(ending.next_payment_at)}.
        </Notice>
      ) : null}

      <section className="plans">
        {PLANS.map((plan) => {
          const current = profile.plan === plan.id;
          const tooSmall = readers.length > plan.readers;
          return (
            <article key={plan.id} className={`card plan ${plan.id === 'familiar' ? 'plan--highlight' : ''} ${current ? 'plan--current' : ''}`}>
              {plan.id === 'familiar' ? <span className="plan__ribbon">Más elegido</span> : null}
              <h2>{plan.name}</h2>
              <p className="plan__price">
                {formatPrice(plan.price)}
                {plan.price > 0 ? <span> al mes</span> : null}
              </p>
              <ul>
                {plan.features.map((feature) => (
                  <li key={feature}>
                    <Check size={16} aria-hidden="true" /> {feature}
                  </li>
                ))}
              </ul>
              {current ? (
                <p className="plan__current">Tu plan actual</p>
              ) : plan.id === 'explorador' ? (
                <p className="muted small">{active ? 'Cancela tu suscripción para volver a este plan.' : ''}</p>
              ) : (
                <Button
                  variant={plan.id === 'familiar' ? 'primary' : 'secondary'}
                  disabled={tooSmall}
                  onClick={() => setChosen(plan.id as PaidPlan)}
                >
                  {active ? `Cambiar a ${plan.name}` : `Elegir ${plan.name}`}
                </Button>
              )}
              {tooSmall && !current ? <p className="muted small">Tienes {readers.length} lectores; este plan permite {plan.readers}.</p> : null}
            </article>
          );
        })}
      </section>

      {chosen ? (
        <section className="card form checkout" aria-live="polite">
          <h2>Pagar {PLANS.find((plan) => plan.id === chosen)?.name}</h2>
          <Field
            label="Correo de tu cuenta de Mercado Pago"
            type="email"
            value={payerEmail}
            onChange={(event) => setPayerEmail(event.target.value)}
            error={emailError}
            hint="Debe ser el mismo correo con el que entras a Mercado Pago, o el pago será rechazado."
          />
          <p className="muted small">
            <ShieldCheck size={16} aria-hidden="true" /> Te llevaremos a Mercado Pago para pagar. Lectoria nunca ve los datos de tu tarjeta.
            {active ? ' Al confirmar el nuevo plan, cancelamos el anterior para que no pagues dos veces.' : ''}
          </p>
          <div className="form__actions">
            <Button loading={redirecting} onClick={pay}>
              Ir a pagar con Mercado Pago
            </Button>
            <Button variant="ghost" onClick={() => setChosen(null)}>
              Cancelar
            </Button>
          </div>
        </section>
      ) : null}

      <ConfirmDialog
        open={confirmCancel}
        title="¿Cancelar tu suscripción?"
        confirmLabel="Sí, cancelar"
        danger
        loading={cancelling}
        onConfirm={cancel}
        onClose={() => setConfirmCancel(false)}
      >
        No se te volverá a cobrar. Mantienes tu plan hasta el final del mes que ya pagaste y luego pasas al plan Explorador.
      </ConfirmDialog>
    </div>
  );
}
