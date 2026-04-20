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
  return (
    <article className={`ms-kpi-card ms-kpi-card--${variant}`} style={delay !== undefined ? { animationDelay: `${delay}ms` } : undefined}>
      <p className="ms-kpi-card-label">{label}</p>
      <p className="ms-kpi-card-value">{value}</p>
      {delta ? (
        <p className={[`ms-kpi-card-delta`, deltaPositive ? 'ms-kpi-card-delta--positive' : 'ms-kpi-card-delta--negative'].join(' ')}>
          {delta}
        </p>
      ) : null}
    </article>
  );
}
