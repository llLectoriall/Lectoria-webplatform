import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';

import { friendlyError } from '@/api/errors';
import { validateEmail, validateName, validatePassword } from '@/domain/validation';
import { AuthLayout } from '@/layout/AuthLayout';
import { useSession } from '@/session/SessionProvider';
import { Button } from '@/ui/Button';
import { Field } from '@/ui/Field';
import { Notice } from '@/ui/States';

export function RegisterPage() {
  const { signUp } = useSession();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const next = { name: validateName(name), email: validateEmail(email), password: validatePassword(password) };
    setErrors(next);
    if (next.name || next.email || next.password) return;
    setLoading(true);
    setError(null);
    try {
      const { needsConfirmation } = await signUp(name, email, password);
      if (needsConfirmation) setSentTo(email.trim().toLowerCase());
    } catch (caught) {
      setError(friendlyError(caught));
    } finally {
      setLoading(false);
    }
  };

  if (sentTo) {
    return (
      <AuthLayout title="Revisa tu correo" subtitle={`Te enviamos un enlace a ${sentTo} para confirmar tu cuenta.`}>
        <p className="muted">Cuando lo abras, vuelve aquí e ingresa con tu correo y contraseña.</p>
        <Link to="/ingresar" className="btn btn--primary">
          <span>Ir a ingresar</span>
        </Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Crea tu cuenta de familia" subtitle="Es gratis. Después podrás agregar a tus hijos y elegir un plan.">
      <form className="form" onSubmit={submit} noValidate>
        <Field label="Tu nombre" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} error={errors.name} />
        <Field
          label="Correo"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={errors.email}
        />
        <Field
          label="Contraseña"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors.password}
          hint="Mínimo 8 caracteres, con letras y números."
        />
        {error ? <Notice tone="error">{error}</Notice> : null}
        <Button type="submit" loading={loading}>
          Crear cuenta
        </Button>
      </form>
      <div className="auth__links">
        <span>
          ¿Ya tienes cuenta? <Link to="/ingresar">Ingresa</Link>
        </span>
      </div>
    </AuthLayout>
  );
}
