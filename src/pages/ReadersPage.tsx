import { ChevronRight, Plus, Settings } from 'lucide-react';
import { Link } from 'react-router';

import { ageFromBirthYear } from '@/domain/age';
import { canAddReader, planInfo } from '@/domain/plans';
import { useFamily } from '@/family/FamilyProvider';
import { Avatar } from '@/ui/Avatar';
import { ButtonLink } from '@/ui/Button';
import { EmptyState, ErrorState, Loading } from '@/ui/States';

export function ReadersPage() {
  const { profile, readers, loading, error, refresh } = useFamily();
  if (loading) return <Loading />;
  if (error || !profile) return <ErrorState message={error ?? 'No encontramos tu perfil.'} onRetry={refresh} />;

  const plan = planInfo(profile.plan);
  const canAdd = canAddReader(profile.plan, readers.length);

  return (
    <div className="page">
      <header className="page__header">
        <div>
          <p className="eyebrow">Mis hijos</p>
          <h1>Perfiles de lectura</h1>
          <p className="muted">
            Tu plan {plan.name} permite {plan.readers === 1 ? '1 lector' : `hasta ${plan.readers} lectores`}. Tienes{' '}
            {readers.length}.
          </p>
        </div>
        {canAdd ? (
          <ButtonLink to="/hijos/nuevo" icon={<Plus size={18} aria-hidden="true" />}>
            Agregar hijo
          </ButtonLink>
        ) : (
          <ButtonLink to="/plan" variant="secondary">
            Mejorar plan para agregar más
          </ButtonLink>
        )}
      </header>

      {readers.length === 0 ? (
        <EmptyState title="Todavía no hay lectores">Agrega a tu hijo o hija para empezar.</EmptyState>
      ) : (
        <ul className="list">
          {readers.map((reader) => (
            <li key={reader.id} className="card list__item">
              <Link to={`/hijos/${reader.id}`} className="list__main">
                <Avatar name={reader.display_name} color={reader.avatar?.color} size={48} />
                <span>
                  <strong>{reader.display_name}</strong>
                  <span className="muted small">
                    {ageFromBirthYear(reader.birth_year)} años · {reader.daily_limit_minutes} min al día
                  </span>
                </span>
                <ChevronRight size={20} aria-hidden="true" className="list__chevron" />
              </Link>
              <Link to={`/hijos/${reader.id}/ajustes`} className="icon-button" aria-label={`Ajustes de ${reader.display_name}`}>
                <Settings size={20} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
