interface LogoProps {
  light?: boolean;
}

export function Logo({ light = false }: LogoProps) {
  return (
    <span className="logo" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem' }}>
      <svg width="38" height="38" viewBox="0 0 48 48" aria-hidden="true">
        <rect width="48" height="48" rx="14" fill="#0ea5e9" />
        <path d="M10 15c5-2 10-1 14 2v19c-4-3-9-4-14-2z" fill="#fff" />
        <path d="M38 15c-5-2-10-1-14 2v19c4-3 9-4 14-2z" fill="#e0f2fe" />
        <path d="M36 6l1.6 3.4L41 11l-3.4 1.6L36 16l-1.6-3.4L31 11l3.4-1.6z" fill="#fbbf24" />
      </svg>
      <span
        style={{
          fontWeight: 700,
          fontSize: '1.4rem',
          letterSpacing: '-0.02em',
          color: light ? '#fff' : 'var(--color-ink)',
        }}
      >
        Lectoria
      </span>
    </span>
  );
}
