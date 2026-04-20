'use client';

import Link from 'next/link';
import './empty-state.css';

export interface EmptyStateProps {
  title: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
  ctaOnClick?: () => void;
}

export function EmptyState({ title, description, ctaLabel, ctaHref, ctaOnClick }: EmptyStateProps) {
  const hasAction = Boolean(ctaLabel);

  return (
    <div className="ms-empty-state">
      <h2 className="ms-empty-state-title">{title}</h2>
      {description ? <p className="ms-empty-state-description">{description}</p> : null}
      {hasAction && ctaHref ? (
        <Link className="ms-empty-state-cta" href={ctaHref}>
          {ctaLabel}
        </Link>
      ) : null}
      {hasAction && !ctaHref ? (
        <button className="ms-empty-state-cta" onClick={ctaOnClick} type="button">
          {ctaLabel}
        </button>
      ) : null}
    </div>
  );
}
