import { api } from '@/lib/data/api-client';
import QRCodesClient from './QRCodesClient';

export default async function MerchantQRCodesPage() {
  const initialQRs = await api.merchant.qrCodes.list({ status: 'all' });

  return <QRCodesClient initialQRs={initialQRs} />;
}
