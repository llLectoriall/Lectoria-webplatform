import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';

import { friendlyError } from '@/api/errors';
import { validateEmail } from '@/domain/validation';
import { AuthLayout } from '@/layout/AuthLayout';
import { useSession } from '@/session/SessionProvider';
import { Button } from '@/ui/Button';
import { Field } from '@/ui/Field';
import { Notice } from '@/ui/States';

export function LoginPage() {
  const { signIn } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const problem = validateEmail(email) ?? (password ? undefined : 'Escribe tu contraseña.');
    setError(problem ?? null);
    if (problem) return;
    setLoading(true);
    try {
      await signIn(email, password);
    } catch (caught) {
      setError(friendlyError(caught));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Hola de nuevo" subtitle="Entra con la misma cuenta que usas en la app de Lectoria.">
      <form className="form" onSubmit={submit} noValidate>
        <Field label="Correo" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        <Field
          label="Contraseña"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        {error ? <Notice tone="error">{error}</Notice> : null}
        <Button type="submit" loading={loading}>
          Ingresar
        </Button>
      </form>
      <div className="auth__links">
        <Link to="/recuperar">Olvidé mi contraseña</Link>
        <span>
          ¿No tienes cuenta? <Link to="/registro">Créala gratis</Link>
        </span>
      </div>
    </AuthLayout>
  );
}
