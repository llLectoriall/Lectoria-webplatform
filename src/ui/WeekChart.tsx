/** Barras simples con los minutos leídos en los últimos 7 días. */
export function WeekChart({ days }: { days: { label: string; date: string; minutes: number }[] }) {
  const max = Math.max(...days.map((day) => day.minutes), 10);
  const total = days.reduce((sum, day) => sum + day.minutes, 0);
  return (
    <figure className="week-chart" aria-label={`Minutos leídos en los últimos 7 días: ${total} en total`}>
      {days.map((day) => (
        <div key={day.date} className="week-chart__day" title={`${day.date}: ${day.minutes} min`}>
          <span className="week-chart__value">{day.minutes > 0 ? day.minutes : ''}</span>
          <span className="week-chart__track">
            <span className="week-chart__bar" style={{ height: `${(day.minutes / max) * 100}%` }} />
          </span>
          <span className="week-chart__label">{day.label}</span>
        </div>
      ))}
    </figure>
  );
}
