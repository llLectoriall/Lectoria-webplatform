import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';

import { friendlyError } from '@/api/errors';
import { createReader } from '@/api/family-api';
import { ageFromBirthYear, birthYearOptions } from '@/domain/age';
import { AVATAR_COLORS } from '@/domain/avatar';
import { canAddReader, planInfo } from '@/domain/plans';
import { validateName } from '@/domain/validation';
import { useFamily } from '@/family/FamilyProvider';
import { Avatar } from '@/ui/Avatar';
import { Button, ButtonLink } from '@/ui/Button';
import { Field, SelectField } from '@/ui/Field';
import { EmptyState, Loading, Notice } from '@/ui/States';

export function NewReaderPage() {
  const { profile, readers, loading, refresh } = useFamily();
  const navigate = useNavigate();
  const years = birthYearOptions();
  const [name, setName] = useState('');
  const [birthYear, setBirthYear] = useState(years[2]);
  const [color, setColor] = useState<string>(AVATAR_COLORS[readers.length % AVATAR_COLORS.length]);
  const [nameError, setNameError] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (loading || !profile) return <Loading />;

  if (!canAddReader(profile.plan, readers.length)) {
    const plan = planInfo(profile.plan);
    return (
      <EmptyState title="Llegaste al límite de tu plan" action={<ButtonLink to="/plan">Ver planes</ButtonLink>}>
        El plan {plan.name} permite {plan.readers === 1 ? '1 lector' : `${plan.readers} lectores`}. Con Familiar Plus pueden leer hasta 4
        hijos.
      </EmptyState>
    );
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const problem = validateName(name);
    setNameError(problem);
    if (problem) return;
    setSaving(true);
    setError(null);
    try {
      const reader = await createReader({ parentId: profile.id, name, birthYear, color });
      await refresh();
      navigate(`/hijos/${reader.id}`, { replace: true });
    } catch (caught) {
      setError(friendlyError(caught));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page page--narrow">
      <header className="page__header">
        <div className="reader-hero">
          <Avatar name={name || '?'} color={color} size={64} />
          <div>
            <p className="eyebrow">Nuevo lector</p>
            <h1>{name.trim() || '¿Quién va a leer?'}</h1>
          </div>
        </div>
      </header>
      <form className="card form" onSubmit={submit} noValidate>
        <Field label="Nombre o apodo" value={name} maxLength={40} onChange={(event) => setName(event.target.value)} error={nameError} />
        <SelectField
          label="Año de nacimiento"
          value={birthYear}
          onChange={(event) => setBirthYear(Number(event.target.value))}
          hint="Con su edad elegimos los libros que le aparecen."
        >
          {years.map((year) => (
            <option key={year} value={year}>
              {year} · {ageFromBirthYear(year)} años
            </option>
          ))}
        </SelectField>
        <fieldset className="swatches">
          <legend>Color</legend>
          {AVATAR_COLORS.map((option) => (
            <label key={option} className="swatch" style={{ background: option }}>
              <input type="radio" name="color" value={option} checked={color === option} onChange={() => setColor(option)} />
              <span className="visually-hidden">Color {option}</span>
            </label>
          ))}
        </fieldset>
        <p className="muted small">Empieza con 30 minutos al día y descanso de 21:00 a 07:00. Puedes cambiarlo en sus ajustes.</p>
        {error ? <Notice tone="error">{error}</Notice> : null}
        <div className="form__actions">
          <Button type="submit" loading={saving}>
            Crear perfil
          </Button>
          <ButtonLink to="/hijos" variant="ghost">
            Cancelar
          </ButtonLink>
        </div>
      </form>
    </div>
  );
}
