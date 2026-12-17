import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';

import { friendlyError } from '@/api/errors';
import { validatePassword } from '@/domain/validation';
import { AuthLayout } from '@/layout/AuthLayout';
import { useSession } from '@/session/SessionProvider';
import { Button } from '@/ui/Button';
import { Field } from '@/ui/Field';
import { Notice } from '@/ui/States';

export function NewPasswordPage() {
  const { session, updatePassword } = useSession();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const problem = validatePassword(password);
    setError(problem ?? null);
    if (problem) return;
    setLoading(true);
    try {
      await updatePassword(password);
      navigate('/', { replace: true });
    } catch (caught) {
      setError(friendlyError(caught));
    } finally {
      setLoading(false);
    }
  };

  if (!session) {
    return (
      <AuthLayout title="El enlace ya no sirve" subtitle="Puede que haya vencido o que ya lo hayas usado.">
        <a className="btn btn--primary" href="/recuperar">
          <span>Pedir otro enlace</span>
        </a>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Crea una contraseña nueva">
      <form className="form" onSubmit={submit} noValidate>
        <Field
          label="Contraseña nueva"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          hint="Mínimo 8 caracteres, con letras y números."
        />
        {error ? <Notice tone="error">{error}</Notice> : null}
        <Button type="submit" loading={loading}>
          Guardar contraseña
        </Button>
      </form>
    </AuthLayout>
  );
}
