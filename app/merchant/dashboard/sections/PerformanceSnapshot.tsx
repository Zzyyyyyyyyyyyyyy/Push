// Path B: this snapshot uses a private inline MiniTile instead of shared KPICard.
// Keeping shared KPICard and kpi-card.css untouched isolates this dashboard-only treatment.
import Link from 'next/link';
import type { Application, Campaign } from '../types';
import type { JSX } from 'react';
import './performance-snapshot.css';

interface PerformanceSnapshotProps {
  campaigns: Campaign[];
  applications: Application[];
  mtdSpend: number;
  totalReach: number;
}

type TrendDirection = 'up' | 'down';

interface MiniTileProps {
  label: string;
  value: string;
  caption: string;
  direction: TrendDirection;
}

const compactNumberFormatter = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

// Mock trend data only.
// Replace with real delta when API provides it.
const trendDirections = {
  activeCampaigns: 'down',
  pendingApplications: 'down',
  creatorFollowers: 'down',
  totalReach: 'up',
  mtdSpend: 'down',
} as const satisfies Record<string, TrendDirection>;

function MiniTile({
  label,
  value,
  caption,
  direction,
}: MiniTileProps): JSX.Element {
  const arrow = direction === 'up' ? '▲' : '▼';

  return (
    <div className="ps-tile">
      <p className="ps-tile-label">{label}</p>
      <div className="ps-value-row">
        <span className="ps-value">{value}</span>
        <span className={`ps-trend ps-trend--${direction}`} aria-label={`${direction} trend`}>
          {arrow}
        </span>
      </div>
      <p className="ps-caption">{caption}</p>
    </div>
  );
}

export function PerformanceSnapshot({
  campaigns,
  applications,
  mtdSpend,
  totalReach,
}: PerformanceSnapshotProps): JSX.Element {
  const activeCampaigns = campaigns.filter((campaign) => campaign.status === 'active').length;
  const pendingApplications = applications.filter(
    (application) => application.status === 'pending',
  ).length;
  // Application lacks a stable accepted-applicants aggregate in this target contract.
  // Using applications.length as the accepted creator count proxy until API data lands.
  const creatorFollowers = applications.length;
  const mtdDirection = trendDirections.mtdSpend as TrendDirection;
  const mtdArrow = mtdDirection === 'up' ? '▲' : '▼';

  return (
    <section className="ps-card" role="region" aria-labelledby="ps-heading">
      <header className="ps-header">
        <p className="ps-eyebrow" id="ps-heading">
          PERFORMANCE SNAPSHOT
        </p>
        <Link
          className="ps-more"
          href="/merchant/analytics"
          aria-label="Open full analytics"
        >
          <span aria-hidden="true">↗</span>
        </Link>
      </header>

      <div className="ps-headline">
        <p className="ps-headline-label">MTD SPEND</p>
        <div className="ps-headline-value-row">
          <span className="ps-headline-value">{currencyFormatter.format(mtdSpend)}</span>
          <span
            className={`ps-trend ps-trend--${mtdDirection}`}
            aria-label={`${mtdDirection} trend`}
          >
            {mtdArrow}
          </span>
        </div>
        <p className="ps-headline-caption">Month to date spend</p>
      </div>

      <div className="ps-grid">
        <MiniTile
          label="ACTIVE CAMPAIGNS"
          value={compactNumberFormatter.format(activeCampaigns)}
          caption="Live campaigns"
          direction={trendDirections.activeCampaigns}
        />
        <MiniTile
          label="PENDING APPLICATIONS"
          value={compactNumberFormatter.format(pendingApplications)}
          caption="Awaiting review"
          direction={trendDirections.pendingApplications}
        />
        <MiniTile
          label="CREATOR FOLLOWERS"
          value={compactNumberFormatter.format(creatorFollowers)}
          caption="Accepted creators proxy"
          direction={trendDirections.creatorFollowers}
        />
        <MiniTile
          label="TOTAL REACH"
          value={compactNumberFormatter.format(totalReach)}
          caption="Estimated audience"
          direction={trendDirections.totalReach}
        />
      </div>
    </section>
  );
}
