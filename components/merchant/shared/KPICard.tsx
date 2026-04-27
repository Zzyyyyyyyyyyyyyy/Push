import './kpi-card.css';

export interface KPICardProps {
  label: string;
  value: string | number;
  delta?: string;
  deltaPositive?: boolean;
  variant?: 'default' | 'accent';
  delay?: number;
}

export function KPICard({
  label,
  value,
  delta,
  deltaPositive = true,
  variant = 'default',
  delay,
}: KPICardProps) {
  const deltaClass = delta ? (deltaPositive ? 'kpi-card__delta--up' : 'kpi-card__delta--down') : 'kpi-card__delta--flat';

  return (
    <article className="kpi-card" style={delay !== undefined ? { animationDelay: `${delay}ms` } : undefined}>
      <p className="kpi-card__eyebrow">{label}</p>
      <p className={['kpi-card__numeral', variant === 'accent' ? 'kpi-card__numeral--primary' : ''].filter(Boolean).join(' ')}>{value}</p>
      {delta ? (
        <p className={['kpi-card__delta', deltaClass].join(' ')}>
          {delta}
        </p>
      ) : null}
    </article>
  );
}
