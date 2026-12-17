import { BookHeart, CreditCard, LayoutDashboard, LogOut, Target, UserRound } from 'lucide-react';
import { NavLink, Outlet } from 'react-router';

import { planInfo } from '@/domain/plans';
import { useFamily } from '@/family/FamilyProvider';
import { useSession } from '@/session/SessionProvider';
import { Logo } from '@/ui/Logo';

const LINKS = [
  { to: '/', label: 'Resumen', icon: LayoutDashboard, end: true },
  { to: '/hijos', label: 'Mis hijos', icon: BookHeart, end: false },
  { to: '/misiones', label: 'Misiones', icon: Target, end: false },
  { to: '/plan', label: 'Plan', icon: CreditCard, end: false },
  { to: '/cuenta', label: 'Cuenta', icon: UserRound, end: false },
];

export function AppLayout() {
  const { signOut } = useSession();
  const { profile } = useFamily();

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar__brand">
          <Logo />
        </div>
        <nav className="sidebar__nav" aria-label="Secciones">
          {LINKS.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className="nav-link">
              <Icon size={20} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar__footer">
          {profile ? (
            <p className="sidebar__plan">
              Plan <strong>{planInfo(profile.plan).name}</strong>
            </p>
          ) : null}
          <button type="button" className="nav-link nav-link--button" onClick={() => signOut()}>
            <LogOut size={20} aria-hidden="true" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
