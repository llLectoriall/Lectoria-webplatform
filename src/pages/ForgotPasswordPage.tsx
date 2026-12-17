import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';

import { friendlyError } from '@/api/errors';
import { validateEmail } from '@/domain/validation';
import { AuthLayout } from '@/layout/AuthLayout';
import { useSession } from '@/session/SessionProvider';
import { Button } from '@/ui/Button';
import { Field } from '@/ui/Field';
import { Notice } from '@/ui/States';

export function ForgotPasswordPage() {
  const { sendPasswordReset } = useSession();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const problem = validateEmail(email);
    setError(problem ?? null);
    if (problem) return;
    setLoading(true);
    try {
      await sendPasswordReset(email);
      setSent(true);
    } catch (caught) {
      setError(friendlyError(caught));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Recupera tu contraseña" subtitle="Te enviaremos un enlace para crear una nueva.">
      {sent ? (
        <Notice tone="success">Si existe una cuenta con ese correo, te llegará un enlace en unos minutos. Revisa también la carpeta de spam.</Notice>
      ) : (
        <form className="form" onSubmit={submit} noValidate>
          <Field label="Correo" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          {error ? <Notice tone="error">{error}</Notice> : null}
          <Button type="submit" loading={loading}>
            Enviar enlace
          </Button>
        </form>
      )}
      <div className="auth__links">
        <Link to="/ingresar">Volver a ingresar</Link>
      </div>
    </AuthLayout>
  );
}
