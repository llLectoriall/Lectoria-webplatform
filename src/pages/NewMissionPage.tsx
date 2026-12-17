import { useMemo, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router';

import { friendlyError } from '@/api/errors';
import { listBooks, listChapterTitles } from '@/api/library-api';
import { createMission } from '@/api/missions-api';
import { ageFromBirthYear, isBookForAge } from '@/domain/age';
import { toIsoDate } from '@/domain/stats';
import { useFamily } from '@/family/FamilyProvider';
import { useLoad } from '@/hooks/use-load';
import { Button, ButtonLink } from '@/ui/Button';
import { Field, SelectField } from '@/ui/Field';
import { EmptyState, ErrorState, Loading, Notice } from '@/ui/States';

const BONUS = [20, 50, 100, 150, 200];

function inDays(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

export function NewMissionPage() {
  const { readers } = useFamily();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [readerId, setReaderId] = useState(params.get('lector') ?? readers[0]?.id ?? '');
  const [bookId, setBookId] = useState('');
  const [toChapter, setToChapter] = useState(1);
  const [title, setTitle] = useState('');
  const [today] = useState(() => inDays(0));
  const [dueOn, setDueOn] = useState(() => inDays(7));
  const [bonus, setBonus] = useState(50);
  const [reward, setReward] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const reader = readers.find((entry) => entry.id === readerId);
  const books = useLoad(listBooks, []);
  const chapters = useLoad(() => (bookId ? listChapterTitles(bookId) : Promise.resolve([])), [bookId]);

  const suitableBooks = useMemo(() => {
    if (!books.data || !reader) return [];
    const age = ageFromBirthYear(reader.birth_year);
    return books.data.filter((book) => isBookForAge(book, age));
  }, [books.data, reader]);

  if (readers.length === 0) {
    return <EmptyState title="Primero agrega a tu hijo" action={<ButtonLink to="/hijos/nuevo">Agregar hijo</ButtonLink>} />;
  }
  if (books.loading && !books.data) return <Loading />;
  if (books.error) return <ErrorState message={books.error} onRetry={books.reload} />;

  const selectedBook = books.data?.find((book) => book.id === bookId);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!reader || !bookId) {
      setError('Elige a tu hijo y un libro.');
      return;
    }
    if (reward.trim().length === 1 || title.trim().length === 1) {
      setError('El nombre de la misión y el premio necesitan al menos 2 letras.');
      return;
    }
    if (dueOn < today) {
      setError('La fecha límite no puede ser en el pasado.');
      return;
    }
    const missionTitle = title.trim() || `Leer «${selectedBook?.title ?? 'el libro'}» hasta el capítulo ${toChapter}`;
    setSaving(true);
    setError(null);
    try {
      await createMission({
        readerId: reader.id,
        bookId,
        title: missionTitle.slice(0, 80),
        toChapter,
        dueOn,
        bonusPoints: bonus,
        rewardTitle: reward,
      });
      navigate('/misiones', { replace: true });
    } catch (caught) {
      setError(friendlyError(caught));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page page--narrow">
      <header className="page__header">
        <div>
          <p className="eyebrow">Nueva misión</p>
          <h1>Un reto de lectura con premio</h1>
        </div>
      </header>
      <form className="card form" onSubmit={submit} noValidate>
        <SelectField
          label="¿Para quién?"
          value={readerId}
          onChange={(event) => {
            setReaderId(event.target.value);
            setBookId('');
          }}
        >
          {readers.map((entry) => (
            <option key={entry.id} value={entry.id}>
              {entry.display_name}
            </option>
          ))}
        </SelectField>

        <SelectField
          label="Libro"
          value={bookId}
          onChange={(event) => {
            setBookId(event.target.value);
            setToChapter(1);
          }}
          hint={reader ? `Mostramos los libros para ${ageFromBirthYear(reader.birth_year)} años.` : undefined}
        >
          <option value="">Elige un libro</option>
          {suitableBooks.map((book) => (
            <option key={book.id} value={book.id}>
              {book.title}
            </option>
          ))}
        </SelectField>

        {bookId ? (
          <SelectField label="Hasta el capítulo" value={toChapter} onChange={(event) => setToChapter(Number(event.target.value))}>
            {(chapters.data ?? []).map((chapter) => (
              <option key={chapter.position} value={chapter.position}>
                {chapter.position}. {chapter.title}
              </option>
            ))}
          </SelectField>
        ) : null}

        <div className="form__row">
          <Field label="Fecha límite" type="date" value={dueOn} min={today} onChange={(event) => setDueOn(event.target.value)} />
          <SelectField label="Puntos extra" value={bonus} onChange={(event) => setBonus(Number(event.target.value))}>
            {BONUS.map((value) => (
              <option key={value} value={value}>
                +{value} puntos
              </option>
            ))}
          </SelectField>
        </div>

        <Field
          label="Nombre de la misión (opcional)"
          value={title}
          maxLength={80}
          placeholder={selectedBook ? `Leer «${selectedBook.title}» hasta el capítulo ${toChapter}` : 'Ej.: Gran aventura de vacaciones'}
          onChange={(event) => setTitle(event.target.value)}
        />
        <Field
          label="Premio real (opcional)"
          value={reward}
          maxLength={80}
          placeholder="Ej.: Ir al parque el sábado"
          hint="Cuando cumpla la misión, te avisaremos para que se lo entregues."
          onChange={(event) => setReward(event.target.value)}
        />

        {error ? <Notice tone="error">{error}</Notice> : null}
        <div className="form__actions">
          <Button type="submit" loading={saving}>
            Crear misión
          </Button>
          <ButtonLink to="/misiones" variant="ghost">
            Cancelar
          </ButtonLink>
        </div>
      </form>
    </div>
  );
}
