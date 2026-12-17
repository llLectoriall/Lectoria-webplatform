import type { Plan } from './types';

export interface PlanInfo {
  id: Plan;
  name: string;
  price: number;
  readers: number;
  features: string[];
}

/** Lo mismo que promete la landing. Los precios reales los fija la función "suscripcion". */
export const PLANS: PlanInfo[] = [
  {
    id: 'explorador',
    name: 'Explorador',
    price: 0,
    readers: 1,
    features: ['1 perfil de lector', '5 libros al mes', 'Misiones básicas'],
  },
  {
    id: 'familiar',
    name: 'Familiar',
    price: 9.9,
    readers: 1,
    features: ['1 perfil de lector', 'Biblioteca completa', 'Trivias, rachas y cofre de premios', 'Panel de padres y control de pantalla'],
  },
  {
    id: 'familiar_plus',
    name: 'Familiar Plus',
    price: 19.9,
    readers: 4,
    features: ['Hasta 4 perfiles de lector', 'Todo lo del plan Familiar', 'Retos en familia', 'Reporte semanal por correo'],
  },
];

export function planInfo(plan: Plan): PlanInfo {
  return PLANS.find((entry) => entry.id === plan) ?? PLANS[0];
}

export function formatPrice(price: number): string {
  return price === 0 ? 'Gratis' : `S/ ${price.toFixed(2)}`;
}

/** ¿Puede la familia agregar otro lector con su plan actual? */
export function canAddReader(plan: Plan, readerCount: number): boolean {
  return readerCount < planInfo(plan).readers;
}
