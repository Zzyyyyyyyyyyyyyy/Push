import MessagesClient from './MessagesClient';
import { getThreads } from '@/lib/api/messages';
import { supabaseService } from '@/lib/supabase/service';
import { requireTenantId } from '@/lib/supabase/tenant';

async function getMerchantThreads() {
  const supabase = supabaseService();
  const tenantId = await requireTenantId();
  const { data: merchant, error } = await supabase.from('merchants').select('id').eq('tenant_id', tenantId).single();

  if (error) {
    throw new Error(error.message);
  }

  if (!merchant?.id) {
    return [];
  }

  return getThreads(supabase, merchant.id, 'all');
}

export default async function MerchantMessagesPage() {
  const initialThreads = await getMerchantThreads();

  return <MessagesClient initialThreads={initialThreads} />;
}
