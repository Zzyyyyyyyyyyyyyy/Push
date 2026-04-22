import { getAttributionSummary } from '@/lib/data/api-client';
import AnalyticsPageClient from './AnalyticsPageClient';

async function getAnalyticsSummary() {
  const to = new Date();
  const from = new Date(to);
  from.setDate(to.getDate() - 30);

  return getAttributionSummary({
    from: from.toISOString(),
    to: to.toISOString(),
  });
}

export default async function MerchantAnalyticsPage() {
  const summary = await getAnalyticsSummary();

  return <AnalyticsPageClient summary={summary} />;
}
