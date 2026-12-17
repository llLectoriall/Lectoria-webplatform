import { Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router';

import { friendlyError } from '@/api/errors';
import { deleteReader, updateReaderSettings } from '@/api/family-api';
import { ageFromBirthYear, birthYearOptions } from '@/domain/age';
import { AVATAR_COLORS } from '@/domain/avatar';
import type { Reader } from '@/domain/types';
import { validateName } from '@/domain/validation';
import { useFamily } from '@/family/FamilyProvider';
import { Avatar } from '@/ui/Avatar';
import { Button, ButtonLink } from '@/ui/Button';
import { ConfirmDialog } from '@/ui/ConfirmDialog';
import { Field, SelectField } from '@/ui/Field';
import { EmptyState, Loading, Notice } from '@/ui/States';

const LIMITS = [15, 20, 30, 45, 60, 90, 120];
const BEDTIME_STARTS = ['19:30', '20:00', '20:30', '21:00', '21:30', '22:00'];
const BEDTIME_ENDS = ['06:00', '06:30', '07:00', '07:30', '08:00'];
// Si el inicio y el fin del descanso son iguales, la base de datos nunca bloquea la lectura.
const NO_BEDTIME = '00:00';

export function ReaderSettingsPage() {
  const { id = '' } = useParams();
  const { readers, loading } = useFamily();
  const reader = readers.find((entry) => entry.id === id);
  if (loading) return <Loading />;
  if (!reader) return <EmptyState title="No encontramos este lector" action={<ButtonLink to="/hijos">Volver</ButtonLink>} />;
  return <ReaderSettingsForm key={reader.id} reader={reader} />;
}

function ReaderSettingsForm({ reader }: { reader: Reader }) {
  const { refresh } = useFamily();
  const navigate = useNavigate();
  const initialStart = reader.bedtime_start.slice(0, 5);
  const initialEnd = reader.bedtime_end.slice(0, 5);
  const [name, setName] = useState(reader.display_name);
  const [birthYear, setBirthYear] = useState(reader.birth_year);
  const [color, setColor] = useState<string>(reader.avatar?.color ?? AVATAR_COLORS[0]);
  const [limit, setLimit] = useState(reader.daily_limit_minutes);
  const [hasBedtime, setHasBedtime] = useState(initialStart !== initialEnd);
  const [start, setStart] = useState(initialStart === initialEnd ? '21:00' : initialStart);
  const [end, setEnd] = useState(initialStart === initialEnd ? '07:00' : initialEnd);
  const [nameError, setNameError] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const years = Array.from(new Set([...birthYearOptions(), reader.birth_year])).sort((a, b) => b - a);
  const limits = Array.from(new Set([...LIMITS, reader.daily_limit_minutes])).sort((a, b) => a - b);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    const problem = validateName(name);
    setNameError(problem);
    setSaved(false);
    if (problem) return;
    setSaving(true);
    setError(null);
    try {
      await updateReaderSettings(reader.id, {
        display_name: name.trim(),
        birth_year: birthYear,
        avatar: { ...reader.avatar, color },
        daily_limit_minutes: limit,
        bedtime_start: hasBedtime ? start : NO_BEDTIME,
        bedtime_end: hasBedtime ? end : NO_BEDTIME,
      });
      await refresh();
      setSaved(true);
    } catch (caught) {
      setError(friendlyError(caught));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await deleteReader(reader.id);
      await refresh();
      navigate('/hijos', { replace: true });
    } catch (caught) {
      setError(friendlyError(caught));
      setConfirming(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="page page--narrow">
      <header className="page__header">
        <div className="reader-hero">
          <Avatar name={name || reader.display_name} color={color} size={64} />
          <div>
            <p className="eyebrow">Ajustes del lector</p>
            <h1>{name.trim() || reader.display_name}</h1>
          </div>
        </div>
      </header>

      <form className="form" onSubmit={save} noValidate>
        <section className="card form">
          <h2>Perfil</h2>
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
        </section>

        <section className="card form">
          <h2>Tiempo de pantalla</h2>
          <SelectField
            label="Minutos de lectura al día"
            value={limit}
            onChange={(event) => setLimit(Number(event.target.value))}
            hint="Al llegar al límite, Tori invita a descansar hasta mañana."
          >
            {limits.map((value) => (
              <option key={value} value={value}>
                {value} minutos
              </option>
            ))}
          </SelectField>
          <fieldset className="segmented">
            <legend>Horario de descanso (hora de Perú)</legend>
            <label>
              <input type="radio" name="bedtime" checked={hasBedtime} onChange={() => setHasBedtime(true)} /> Con horario
            </label>
            <label>
              <input type="radio" name="bedtime" checked={!hasBedtime} onChange={() => setHasBedtime(false)} /> Sin horario
            </label>
          </fieldset>
          {hasBedtime ? (
            <div className="form__row">
              <SelectField label="Desde" value={start} onChange={(event) => setStart(event.target.value)}>
                {BEDTIME_STARTS.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </SelectField>
              <SelectField label="Hasta" value={end} onChange={(event) => setEnd(event.target.value)}>
                {BEDTIME_ENDS.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </SelectField>
            </div>
          ) : (
            <p className="muted small">Podrá leer a cualquier hora, siempre dentro de sus minutos del día.</p>
          )}
        </section>

        {error ? <Notice tone="error">{error}</Notice> : null}
        {saved ? <Notice tone="success">Cambios guardados. La app los usa desde ahora.</Notice> : null}
        <div className="form__actions">
          <Button type="submit" loading={saving}>
            Guardar cambios
          </Button>
          <ButtonLink to={`/hijos/${reader.id}`} variant="ghost">
            Volver
          </ButtonLink>
        </div>
      </form>

      <section className="card danger-zone">
        <h2>Eliminar perfil</h2>
        <p className="muted">Se borran para siempre sus puntos, gemas, racha, avance, misiones y premios.</p>
        <Button variant="danger" icon={<Trash2 size={18} aria-hidden="true" />} onClick={() => setConfirming(true)}>
          Eliminar a {reader.display_name}
        </Button>
      </section>

      <ConfirmDialog
        open={confirming}
        title={`¿Eliminar el perfil de ${reader.display_name}?`}
        confirmLabel="Sí, eliminar"
        danger
        loading={deleting}
        onConfirm={remove}
        onClose={() => setConfirming(false)}
      >
        Se borrarán para siempre sus puntos, gemas, racha, avance en los libros, misiones y premios. Esto no se puede deshacer.
      </ConfirmDialog>
    </div>
  );
}
