'use client';

import { EmptyState, KPICard, PageHeader } from '@/components/merchant/shared';
import type { AttributionSummary } from '@/lib/data/api-client';
import './analytics.css';

interface AnalyticsPageClientProps {
  summary: AttributionSummary;
}

function formatUsd(value: number): string {
  return `$${value.toLocaleString('en-US', {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDateLabel(value: string): string {
  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function ByDayChart({
  data,
}: {
  data: Array<{ date: string; scans: number; verified: number }>;
}) {
  if (data.length === 0) {
    return (
      <div className="an-empty-wrap">
        <EmptyState
          title="No conversions in this window"
          description="New attributed activity will appear here."
        />
      </div>
    );
  }

  const maxVerified = Math.max(...data.map((point) => point.verified), 1);

  return (
    <div className="an-chart" role="img" aria-label="Attributed conversions by day">
      {data.map((point) => {
        const height = Math.max(12, (point.verified / maxVerified) * 100);

        return (
          <div key={point.date} className="an-chart-item">
            <div className="an-chart-track">
              <span className="an-chart-tooltip">
                {point.verified} conversions · {point.scans} scans
              </span>
              <div className="an-chart-bar" style={{ height: `${height}%` }} />
            </div>
            <span className="an-chart-label">{formatDateLabel(point.date)}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function AnalyticsPageClient({ summary }: AnalyticsPageClientProps) {
  const creatorRows = [...summary.by_creator].sort((left, right) => right.revenue - left.revenue);
  const hasNoConversionData = summary.verified_customers === 0 && summary.scans === 0;

  return (
    <div className="an-page">
      <PageHeader
        eyebrow="PERFORMANCE"
        title="Analytics"
        subtitle="Track ROI, conversions, creator performance, and fraud signals across all campaigns."
        action={<span className="an-time-range">Last 30 days</span>}
      />

      <section className="an-kpis" aria-label="Overview metrics">
        <KPICard label="Total Conversions" value={summary.verified_customers} delay={40} />
        <KPICard
          label="Revenue Attributed"
          value={formatUsd(summary.revenue_attributed / 100)}
          delay={100}
        />
        <KPICard label="Blended ROI" value={`${summary.roi}x`} delay={160} />
        <KPICard label="Active Creators" value={summary.by_creator.length} delay={220} />
        <KPICard label="Fraud Rate" value={summary.fraud_flags} variant="accent" delay={280} />
      </section>

      <section className="an-section" aria-labelledby="roi-title">
        <div className="an-section-head">
          <p className="an-eyebrow">TIME SERIES</p>
          <h2 id="roi-title">Attributed conversions</h2>
        </div>
        {hasNoConversionData ? (
          <div className="an-empty-wrap">
            <EmptyState
              title="NO CONVERSIONS YET"
              description="Data appears here once creators drive verified visits."
            />
          </div>
        ) : (
          <ByDayChart data={summary.by_day} />
        )}
      </section>

      <section className="an-section" aria-labelledby="creator-leaderboard-title">
        <div className="an-section-head">
          <p className="an-eyebrow">BY CREATOR</p>
          <h2 id="creator-leaderboard-title">Creator Leaderboard</h2>
        </div>
        {hasNoConversionData ? (
          <div className="an-empty-wrap">
            <EmptyState title="NO ATTRIBUTED CREATORS YET" />
          </div>
        ) : summary.by_creator.length === 0 ? (
          <div className="an-empty-wrap">
            <EmptyState
              title="NO ATTRIBUTED CREATORS YET"
              description="Creator performance appears after verified activity."
            />
          </div>
        ) : (
          <div className="an-creator-leaderboard">
            {creatorRows.map((creator, index) => (
              <article key={creator.creator_id} className="an-leaderboard-item">
                <p
                  className={`an-leaderboard-rank${index < 3 ? ' an-leaderboard-rank--top' : ''}`}
                >
                  {index + 1}
                </p>
                <div className="an-leaderboard-main">
                  <p className="an-leaderboard-handle">{creator.creator_id}</p>
                  <div className="an-leaderboard-stats">
                    <div>
                      <span>Scans</span>
                      <strong>{creator.scans}</strong>
                    </div>
                    <div>
                      <span>Verified</span>
                      <strong>{creator.verified}</strong>
                    </div>
                    <div>
                      <span>Revenue</span>
                      <strong>{formatUsd(creator.revenue / 100)}</strong>
                    </div>
                    <div>
                      <span>ROI</span>
                      <strong>{creator.roi.toFixed(1)}x</strong>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <style jsx global>{`
        .an-page .ms-kpi-card-value {
          overflow-wrap: break-word;
          font-variant-numeric: tabular-nums;
        }

        @media (max-width: 1240px) {
          .an-page .ms-kpi-card-value {
            font-size: clamp(36px, 4vw, 56px);
          }
        }
      `}</style>
    </div>
  );
}
