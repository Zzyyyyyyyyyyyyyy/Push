'use client';

import type { JSX, SyntheticEvent } from 'react';
import { useMemo } from 'react';
import Link from 'next/link';
import { EmptyState, TierBadge } from '@/components/merchant/shared';
import type { Application } from '../types';
import './recent-applications.css';

interface RecentApplicationsProps {
  applications: Application[];
}

const STATUS_LABEL: Record<Application['status'], string> = {
  accepted: 'Accepted',
  pending: 'Pending',
  rejected: 'Rejected',
};

// Application statuses need accepted/rejected colors without widening the shared StatusBadge contract.

function getInitials(name: string): string {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('');

  return initials.toUpperCase() || 'NA';
}

function formatHandle(handle: string): string {
  return handle.startsWith('@') ? handle : `@${handle}`;
}

function handleAvatarError(event: SyntheticEvent<HTMLImageElement>): void {
  const image = event.currentTarget;
  const fallback = image.nextElementSibling as HTMLElement | null;

  image.hidden = true;
  fallback?.removeAttribute('hidden');
}

export function RecentApplications({ applications }: RecentApplicationsProps): JSX.Element {
  const recentApplications = useMemo(
    () =>
      [...applications]
        .sort((left, right) => new Date(right.applied_at).getTime() - new Date(left.applied_at).getTime())
        .slice(0, 4),
    [applications],
  );

  return (
    <section className="ra-section" aria-labelledby="recent-applications-title">
      <div className="ra-card">
        <header className="ra-header">
          <h2 id="recent-applications-title" className="ra-eyebrow">
            Recent Applications
          </h2>
          <Link className="ra-more" href="/merchant/applicants" aria-label="View all applicants">
            <span aria-hidden="true">...</span>
          </Link>
        </header>

        {recentApplications.length === 0 ? (
          <div className="ra-empty">
            <EmptyState
              title="No applications yet"
              description="Applications from creators will show up here once campaigns start receiving interest."
              ctaLabel="View applicants"
              ctaHref="/merchant/applicants"
            />
          </div>
        ) : (
          <div className="ra-list" aria-label="Recent creator applications">
            {recentApplications.map((application) => {
              const initials = getInitials(application.creator_name);

              return (
                <Link
                  key={application.id}
                  className="ra-row"
                  href={`/merchant/applicants?id=${encodeURIComponent(application.id)}`}
                >
                  <span className="ra-avatar" aria-hidden="true">
                    {application.creator_avatar ? (
                      <img
                        className="ra-avatar-image"
                        src={application.creator_avatar}
                        alt=""
                        onError={handleAvatarError}
                      />
                    ) : null}
                    <span className="ra-avatar-fallback" hidden={Boolean(application.creator_avatar)}>
                      {initials}
                    </span>
                  </span>

                  <span className="ra-copy">
                    <span className="ra-name">{application.creator_name}</span>
                    <span className="ra-meta">
                      {formatHandle(application.creator_handle)} - {application.campaign_title}
                    </span>
                  </span>

                  <span className="ra-tier">
                    <TierBadge tier={application.creator_tier} />
                  </span>

                  <span className={`ra-status ra-status--${application.status}`}>
                    {STATUS_LABEL[application.status]}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
