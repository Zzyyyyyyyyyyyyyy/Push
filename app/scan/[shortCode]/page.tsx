import type { HeroOffer } from '@/lib/offers/types';
import { MOCK_QR_CODES, type QRCodeRecord } from '@/lib/attribution/mock-qr-codes-extended';
import { MOCK_CAMPAIGNS } from '@/app/merchant/campaigns/mock';
import { MOCK_LOCATIONS, type Location } from '@/lib/merchant/mock-locations';
import ScanClient from './ScanClient';
import './scan.css';

type PageProps = {
  params: Promise<{ shortCode: string }>;
};

type ScanPageData = {
  shortCode: string;
  creatorHandle: string;
  creatorName: string;
  creatorId: string;
  posterType: QRCodeRecord['poster_type'];
  campaignTitle: string;
  heroOffer: HeroOffer;
  locations: Location[];
};

function getShortCode(record: QRCodeRecord & { short_code?: string }) {
  if (typeof record.short_code === 'string' && record.short_code.length > 0) {
    return record.short_code;
  }

  const scanUrlCode = record.scan_url.split('/').filter(Boolean).at(-1);
  return scanUrlCode ?? record.id;
}

function InvalidQrFallback() {
  return (
    <main className="scan-invalid">
      <div className="scan-invalid__brand" aria-label="Push">
        <span className="scan-brand__word">Push</span>
        <span className="scan-brand__dot" aria-hidden="true" />
      </div>
      <p className="scan-invalid__eyebrow">PUBLIC SCAN PAGE</p>
      <h1>Invalid QR code</h1>
      <p>This scan link is unavailable or no longer active.</p>
    </main>
  );
}

export default async function ScanPage({ params }: PageProps) {
  const { shortCode } = await params;

  const qr = MOCK_QR_CODES.find((record) => getShortCode(record) === shortCode);

  if (!qr) {
    return <InvalidQrFallback />;
  }

  const campaign = MOCK_CAMPAIGNS.find((record) => record.id === qr.campaign_id);

  if (!campaign) {
    return <InvalidQrFallback />;
  }

  const locations = campaign.applicable_location_ids
    .map((locationId) => MOCK_LOCATIONS.find((location) => location.id === locationId))
    .filter((location): location is Location => Boolean(location));

  if (locations.length !== campaign.applicable_location_ids.length || locations.length === 0) {
    return <InvalidQrFallback />;
  }

  const data: ScanPageData = {
    shortCode,
    creatorHandle: qr.creator_handle.replace(/^@/, ''),
    creatorName: qr.creator_name,
    creatorId: qr.creator_id,
    posterType: qr.poster_type,
    campaignTitle: campaign.title,
    heroOffer: campaign.hero_offer,
    locations,
  };

  return <ScanClient data={data} />;
}
