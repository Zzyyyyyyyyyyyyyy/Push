import {
  MOCK_QR_CODES,
  type QRCodeRecord,
} from "@/lib/attribution/mock-qr-codes-extended";
import { MOCK_LOCATIONS } from "@/lib/merchant/mock-locations";

export type PublicQrLocation = {
  id: string;
  name: string;
  address: string;
  distance: string;
};

export type MockQRCode = QRCodeRecord & {
  shortCode: string;
  campaignId: string;
  campaignTitle: string;
  creatorId: string;
  creatorName: string;
  creatorHandle: string;
  merchantId: string;
  businessName: string;
  businessAddress: string;
  lat: number;
  lng: number;
  payout: number;
  category: string;
  description: string;
  offerTier1: string;
  offerTier2: string;
  expiresAt: string;
  locations: PublicQrLocation[];
};

function formatAddress(address: string, city: string, state: string, zip: string) {
  return `${address}, ${city}, ${state} ${zip}`;
}

function getRelatedLocations(record: QRCodeRecord): PublicQrLocation[] {
  const matchingLocations = MOCK_LOCATIONS.filter((location) =>
    location.business_name.toLowerCase().includes(record.campaign_name.toLowerCase().split(" ")[0]?.toLowerCase() ?? ""),
  );
  const locations = matchingLocations.length > 0 ? matchingLocations : MOCK_LOCATIONS.slice(0, 3);

  return locations.slice(0, 3).map((location, index) => ({
    id: location.id,
    name: location.name,
    address: formatAddress(location.address, location.city, location.state, location.zip),
    distance: index === 0 ? "0.2 mi" : `${index + 1}.1 mi`,
  }));
}

function mapRecord(record: QRCodeRecord): MockQRCode {
  const primaryLocation = MOCK_LOCATIONS[0];
  const locations = getRelatedLocations(record);

  return {
    ...record,
    shortCode: record.scan_url.split("/").pop() ?? record.id,
    campaignId: record.campaign_id,
    campaignTitle: record.campaign_name,
    creatorId: record.creator_id,
    creatorName: record.creator_name,
    creatorHandle: record.creator_handle.replace(/^@/, ""),
    merchantId: primaryLocation.merchant_id,
    businessName: primaryLocation.business_name,
    businessAddress: formatAddress(
      primaryLocation.address,
      primaryLocation.city,
      primaryLocation.state,
      primaryLocation.zip,
    ),
    lat: primaryLocation.lat,
    lng: primaryLocation.lng,
    payout: Math.round(record.attributed_revenue / Math.max(record.verified_customers, 1)),
    category: "Lifestyle",
    description: record.sub_message,
    offerTier1: record.hero_message,
    offerTier2: "Scan in-store to unlock the standard offer tied to this campaign.",
    expiresAt: new Date(
      Date.parse(record.created_at) + 30 * 24 * 60 * 60 * 1000,
    ).toISOString(),
    locations,
  };
}

export function getQRCode(shortCode: string): MockQRCode | null {
  const record =
    MOCK_QR_CODES.find((item) => item.id === shortCode) ??
    MOCK_QR_CODES.find((item) => item.scan_url.endsWith(`/${shortCode}`));

  return record ? mapRecord(record) : null;
}

export function isQRExpired(code: MockQRCode): boolean {
  return code.disabled || Date.parse(code.expiresAt) < Date.now();
}

export function heroSlotsRemaining(code: MockQRCode): number {
  return Math.max(0, 25 - code.conversion_count);
}
