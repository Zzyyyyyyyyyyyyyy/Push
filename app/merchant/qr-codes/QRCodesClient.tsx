'use client';

import { useMemo, useState } from 'react';
import { EmptyState, FilterTabs, KPICard, PageHeader } from '@/components/merchant/shared';
import {
  MOCK_QR_CODES,
  POSTER_TYPE_LABELS,
  type QRCodeRecord,
} from '@/lib/attribution/mock-qr-codes-extended';
import './qr-codes.css';

type PosterFilterType = 'all' | 'a4' | 'table-tent' | 'window-sticker' | 'cash-register';

function slug(value: string) {
  return value.toLowerCase().replace(/\s+/g, '-');
}

const campaignTabs = [
  { value: 'all', label: 'All campaigns' },
  ...Array.from(new Set(MOCK_QR_CODES.map((item) => item.campaign_name))).map((campaign) => ({
    value: slug(campaign),
    label: campaign,
  })),
];

const typeTabs = [
  { value: 'all', label: 'All types' },
  { value: 'a4', label: 'A4 Poster' },
  { value: 'table-tent', label: 'Table Tent 4×6"' },
  { value: 'window-sticker', label: 'Window Sticker 8×8"' },
  { value: 'cash-register', label: 'Cash Register 3×3"' },
];

function formatCurrency(valueInCents: number): string {
  return `$${(valueInCents / 100).toLocaleString('en-US')}`;
}

function renderHandle(handle: string) {
  return handle.startsWith('@') ? handle.slice(1) : handle;
}

export default function QRCodesClient() {
  const [campaignFilter, setCampaignFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState<PosterFilterType>('all');
  const [showEmpty, setShowEmpty] = useState(false);

  const filtered = useMemo(() => {
    if (showEmpty) {
      return [];
    }

    return MOCK_QR_CODES.filter((item) => {
      const campaignMatch = campaignFilter === 'all' || slug(item.campaign_name) === campaignFilter;
      const typeMatch = typeFilter === 'all' || item.poster_type === typeFilter;
      return campaignMatch && typeMatch;
    });
  }, [campaignFilter, showEmpty, typeFilter]);

  return (
    <section className="qr-page">
      <PageHeader
        eyebrow="CREATIVE"
        title="QR Codes & Posters"
        subtitle="Print-ready QR codes that link each scan back to your Push campaigns."
        action={<button className="btn-primary">Generate new QR</button>}
      />

      <div className="qr-kpi-grid">
        <KPICard label="Generated" value={18} delta="+4 this week" delay={40} />
        <KPICard label="Scanned" value={1247} delta="+11.4%" delay={100} />
        <KPICard label="Conversion rate" value="16.2%" delta="+2.1 pts" delay={160} />
      </div>

      <div className="qr-actions">
        <button className="qr-toggle" type="button" onClick={() => setShowEmpty((v) => !v)}>
          {showEmpty ? 'Show templates' : 'Show empty state'}
        </button>
      </div>

      <div className="qr-filters">
        <FilterTabs tabs={campaignTabs} value={campaignFilter} onChange={setCampaignFilter} />
        <FilterTabs tabs={typeTabs} value={typeFilter} onChange={(value) => setTypeFilter(value as PosterFilterType)} />
      </div>

      {filtered.length === 0 ? (
        <div className="qr-empty-wrap">
          <EmptyState title="No poster templates" description="Try a different campaign or QR type filter." />
        </div>
      ) : (
        <div className="qr-poster-grid" aria-label="Poster template grid">
          {filtered.map((item: QRCodeRecord) => (
            <article key={item.id} className="qr-poster-card">
              <div className="qr-poster-head">
                <span>{item.campaign_name}</span>
                <span>{POSTER_TYPE_LABELS[item.poster_type]}</span>
              </div>

              <p className="qr-card__creator">
                Creator: <span>@</span>
                {renderHandle(item.creator_handle)}
              </p>

              <div className="qr-poster-code" aria-hidden="true">
                <svg viewBox="0 0 64 64" width="84" height="84" fill="none">
                  <rect x="2" y="2" width="60" height="60" stroke="var(--dark)" />
                  <rect x="8" y="8" width="12" height="12" fill="var(--dark)" />
                  <rect x="44" y="8" width="12" height="12" fill="var(--dark)" />
                  <rect x="8" y="44" width="12" height="12" fill="var(--dark)" />
                  <rect x="26" y="26" width="4" height="4" fill="var(--dark)" />
                  <rect x="34" y="26" width="4" height="4" fill="var(--dark)" />
                  <rect x="26" y="34" width="4" height="4" fill="var(--dark)" />
                  <rect x="34" y="34" width="4" height="4" fill="var(--dark)" />
                </svg>
              </div>

              <div className="qr-card__stats" aria-label="QR code performance">
                <div className="qr-card__stat">
                  <span className="qr-card__stat-label">Scans</span>
                  <strong className="qr-card__stat-value">{item.scan_count}</strong>
                </div>
                <div className="qr-card__stat">
                  <span className="qr-card__stat-label">Conversions</span>
                  <strong className="qr-card__stat-value">{item.verified_customers}</strong>
                </div>
                <div className="qr-card__stat">
                  <span className="qr-card__stat-label">Revenue</span>
                  <strong className="qr-card__stat-value">{formatCurrency(item.attributed_revenue)}</strong>
                </div>
              </div>

              <p className="qr-poster-note">Print-ready export with attribution tags.</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
