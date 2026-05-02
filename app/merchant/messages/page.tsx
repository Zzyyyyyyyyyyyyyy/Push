import MessagesClient from './MessagesClient';
import { getThreads } from '@/lib/api/messages';
import { supabaseService } from '@/lib/supabase/service';
import { requireTenantId } from '@/lib/supabase/tenant';
import { getThreadsForRole } from '@/lib/messaging/mock-threads';

const USE_MOCK =
  typeof process !== 'undefined' && process.env.NEXT_PUBLIC_USE_MOCK === '1';

const DEMO_MERCHANT_ID = 'demo-merchant-001';

async function getMerchantThreads() {
  if (USE_MOCK) {
    // Mock mode: surface the demo threads where the merchant is a participant.
    return getThreadsForRole('merchant', DEMO_MERCHANT_ID);
  }

  try {
    const supabase = supabaseService();
    const tenantId = await requireTenantId();
    const { data: merchant, error } = await supabase
      .from('merchants')
      .select('id')
      .eq('tenant_id', tenantId)
      .single();

    if (error || !merchant?.id) {
      return [];
    }

    return await getThreads(supabase, merchant.id, 'all');
  } catch {
    return [];
  }
}

export default async function MerchantMessagesPage() {
  const initialThreads = await getMerchantThreads();

  return <MessagesClient initialThreads={initialThreads} />;
}
