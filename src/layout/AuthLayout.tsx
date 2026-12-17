import type { ReactNode } from 'react';

import { Logo } from '@/ui/Logo';

/** Marco de las páginas de ingreso: tarjeta centrada con el logo. */
export function AuthLayout({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="auth">
      <div className="auth__card">
        <a href="https://lectoria-landing.vercel.app" className="auth__logo" aria-label="Lectoria, ir a la página principal">
          <Logo />
        </a>
        <h1>{title}</h1>
        {subtitle ? <p className="auth__subtitle">{subtitle}</p> : null}
        {children}
      </div>
      <p className="auth__footer">Panel para madres, padres y cuidadores de Lectoria</p>
    </div>
  );
}
