'use client';

import { useMemo, useState } from 'react';
import { EmptyState, FilterTabs, KPICard, PageHeader } from '@/components/merchant/shared';
import PosterPreview from './PosterPreview';
import './qr-codes.css';

interface PosterItem {
  id: string;
  campaign: string;
  type: 'A4' | 'Table Tent' | 'Window Sticker';
}

const posters: PosterItem[] = [
  { id: 'qr-001', campaign: 'Spring Launch', type: 'A4' },
  { id: 'qr-002', campaign: 'Creator Night', type: 'Table Tent' },
  { id: 'qr-003', campaign: 'In-Store Promo', type: 'Window Sticker' },
  { id: 'qr-004', campaign: 'Spring Launch', type: 'Window Sticker' },
];

const campaignTabs = [
  { value: 'all', label: 'All campaigns' },
  { value: 'spring-launch', label: 'Spring Launch' },
  { value: 'creator-night', label: 'Creator Night' },
  { value: 'in-store-promo', label: 'In-Store Promo' },
];

const typeTabs = [
  { value: 'all', label: 'All types' },
  { value: 'A4', label: 'A4' },
  { value: 'Table Tent', label: 'Table Tent' },
  { value: 'Window Sticker', label: 'Window Sticker' },
];

const slug = (value: string) => value.toLowerCase().replace(/\s+/g, '-');

export default function QRCodesClient() {
  const [campaignFilter, setCampaignFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showEmpty, setShowEmpty] = useState(false);

  const filtered = useMemo(() => {
    if (showEmpty) {
      return [];
    }

    return posters.filter((item) => {
      const campaignMatch = campaignFilter === 'all' || slug(item.campaign) === campaignFilter;
      const typeMatch = typeFilter === 'all' || item.type === typeFilter;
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
        <FilterTabs tabs={typeTabs} value={typeFilter} onChange={setTypeFilter} />
      </div>

      {filtered.length === 0 ? (
        <div className="qr-empty-wrap">
          <EmptyState title="No poster templates" description="Try a different campaign or QR type filter." />
        </div>
      ) : (
        <div className="qr-poster-grid" aria-label="Poster template grid">
          {filtered.map((item) => (
            <PosterPreview key={item.id} campaign={item.campaign} type={item.type} />
          ))}
        </div>
      )}
    </section>
  );
}
