import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  loading?: boolean;
  icon?: ReactNode;
}

export function Button({ variant = 'primary', loading = false, icon, children, disabled, className = '', ...rest }: ButtonProps) {
  return (
    <button className={`btn btn--${variant} ${className}`} disabled={disabled || loading} aria-busy={loading} {...rest}>
      {loading ? <span className="spinner spinner--small" aria-hidden="true" /> : icon}
      <span>{children}</span>
    </button>
  );
}

export function ButtonLink({ to, variant = 'primary', icon, children }: { to: string; variant?: Variant; icon?: ReactNode; children: ReactNode }) {
  return (
    <Link to={to} className={`btn btn--${variant}`}>
      {icon}
      <span>{children}</span>
    </Link>
  );
}
