import { supabase } from '@/lib/supabase';
import type { Plan, Subscription } from '@/domain/types';

import { unwrap } from './errors';

export async function listSubscriptions(): Promise<Subscription[]> {
  return unwrap(
    await supabase
      .from('subscriptions')
      .select('id, plan, status, amount, next_payment_at, created_at')
      .order('created_at', { ascending: false })
      .limit(10),
  );
}

const PAYMENT_ERRORS: Record<string, string> = {
  payments_not_configured: 'Los pagos todavía no están activados. Vuelve a intentarlo pronto.',
  bad_email: 'Escribe el correo de tu cuenta de Mercado Pago.',
  no_active_subscription: 'No tienes una suscripción activa.',
  payment_provider_error: 'Mercado Pago no respondió. Inténtalo de nuevo en unos minutos.',
};

async function callSubscription(body: Record<string, string>): Promise<Record<string, unknown>> {
  const { data, error } = await supabase.functions.invoke('suscripcion', { body });
  if (error) {
    let code = '';
    try {
      const context = (error as { context?: Response }).context;
      code = context ? String(((await context.json()) as { error?: string }).error ?? '') : '';
    } catch {
      // Sin cuerpo: usamos el mensaje general.
    }
    throw new Error(PAYMENT_ERRORS[code] ?? 'No pudimos conectar con el sistema de pagos. Inténtalo de nuevo.');
  }
  return data as Record<string, unknown>;
}

/** Crea la suscripción en Mercado Pago y devuelve el enlace donde el padre paga. */
export async function startSubscription(plan: Exclude<Plan, 'explorador'>, payerEmail: string): Promise<string> {
  const data = await callSubscription({ action: 'crear', plan, payerEmail });
  return String(data.checkoutUrl);
}

export async function cancelSubscription(): Promise<void> {
  await callSubscription({ action: 'cancelar' });
}
