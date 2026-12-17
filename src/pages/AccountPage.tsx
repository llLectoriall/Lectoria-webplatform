import { useState, type FormEvent } from 'react';

import { friendlyError } from '@/api/errors';
import { setParentPin, updateFullName } from '@/api/family-api';
import { validateName, validatePin } from '@/domain/validation';
import { useFamily } from '@/family/FamilyProvider';
import { supabase } from '@/lib/supabase';
import { useSession } from '@/session/SessionProvider';
import { Button } from '@/ui/Button';
import { Field } from '@/ui/Field';
import { Loading, Notice } from '@/ui/States';

export function AccountPage() {
  const { session, signOut } = useSession();
  const { profile, refresh } = useFamily();
  if (!profile || !session) return <Loading />;
  return (
    <div className="page page--narrow">
      <header className="page__header">
        <div>
          <p className="eyebrow">Cuenta</p>
          <h1>Tus datos</h1>
          <p className="muted">{session.user.email}</p>
        </div>
      </header>
      <NameForm initial={profile.full_name} onSaved={refresh} />
      <PinForm email={session.user.email ?? ''} />
      <section className="card">
        <h2>Sesión</h2>
        <p className="muted">Si usas una computadora compartida, cierra sesión al terminar.</p>
        <Button variant="secondary" onClick={() => signOut()}>
          Cerrar sesión
        </Button>
      </section>
    </div>
  );
}

function NameForm({ initial, onSaved }: { initial: string; onSaved: () => Promise<void> }) {
  const [name, setName] = useState(initial);
  const [error, setError] = useState<string | undefined>();
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const problem = validateName(name);
    setError(problem);
    setSaved(false);
    if (problem) return;
    setSaving(true);
    try {
      await updateFullName(name);
      await onSaved();
      setSaved(true);
    } catch (caught) {
      setError(friendlyError(caught));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card form" onSubmit={submit} noValidate>
      <h2>Tu nombre</h2>
      <Field label="Nombre" value={name} maxLength={120} onChange={(event) => setName(event.target.value)} error={error} />
      {saved ? <Notice tone="success">Guardado.</Notice> : null}
      <Button type="submit" variant="secondary" loading={saving}>
        Guardar nombre
      </Button>
    </form>
  );
}

/** Cambia el PIN de la zona de padres de la app. Pide la contraseña para que un niño no pueda hacerlo. */
function PinForm({ email }: { email: string }) {
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSaved(false);
    const problem = (password ? undefined : 'Escribe tu contraseña.') ?? validatePin(pin);
    setError(problem ?? null);
    if (problem) return;
    setSaving(true);
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) throw authError;
      await setParentPin(pin);
      setSaved(true);
      setPassword('');
      setPin('');
    } catch (caught) {
      setError(friendlyError(caught));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card form" onSubmit={submit} noValidate>
      <h2>PIN de la zona de padres</h2>
      <p className="muted">Es el código de 4 números que la app pide para entrar a la zona de padres.</p>
      <Field
        label="Tu contraseña"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <Field
        label="PIN nuevo"
        inputMode="numeric"
        autoComplete="off"
        maxLength={4}
        value={pin}
        onChange={(event) => setPin(event.target.value.replace(/\D/g, ''))}
      />
      {error ? <Notice tone="error">{error}</Notice> : null}
      {saved ? <Notice tone="success">PIN actualizado. Úsalo la próxima vez que abras la zona de padres.</Notice> : null}
      <Button type="submit" variant="secondary" loading={saving}>
        Cambiar PIN
      </Button>
    </form>
  );
}
