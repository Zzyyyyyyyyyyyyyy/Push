create table if not exists public.billing_invoice_line_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.billing_invoices(id) on delete cascade,
  description text not null,
  quantity integer not null default 1,
  unit_amount_cents bigint not null default 0,
  total_amount_cents bigint not null default 0,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint billing_invoice_line_items_metadata_is_object
    check (jsonb_typeof(metadata) = 'object')
);

create index if not exists idx_billing_invoice_line_items_invoice_id
  on public.billing_invoice_line_items (invoice_id, created_at);

alter table public.billing_invoice_line_items enable row level security;

drop policy if exists billing_invoice_line_items_select_owner on public.billing_invoice_line_items;
create policy billing_invoice_line_items_select_owner
  on public.billing_invoice_line_items
  for select
  using (
    exists (
      select 1
      from public.billing_invoices invoice_row
      where invoice_row.id = billing_invoice_line_items.invoice_id
        and public.is_tenant_member(invoice_row.tenant_id)
    )
  );

drop policy if exists billing_invoice_line_items_write_owner on public.billing_invoice_line_items;
create policy billing_invoice_line_items_write_owner
  on public.billing_invoice_line_items
  for all
  using (
    exists (
      select 1
      from public.billing_invoices invoice_row
      where invoice_row.id = billing_invoice_line_items.invoice_id
        and public.is_tenant_owner(invoice_row.tenant_id)
    )
  )
  with check (
    exists (
      select 1
      from public.billing_invoices invoice_row
      where invoice_row.id = billing_invoice_line_items.invoice_id
        and public.is_tenant_owner(invoice_row.tenant_id)
    )
  );

do $$
begin
  if not exists (select 1 from pg_type where typname = 'payment_status') then
    create type public.payment_status as enum (
      'pending',
      'processing',
      'paid',
      'failed'
    );
  end if;
end
$$;

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null references public.tenants(id) on delete cascade,
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  creator_id uuid not null references public.creators(id) on delete cascade,
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  milestone_id uuid,
  amount_cents bigint not null,
  status public.payment_status not null default 'pending',
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create index if not exists idx_payments_tenant_id_created_at_desc
  on public.payments (tenant_id, created_at desc);

alter table public.payments enable row level security;

drop policy if exists payments_select_owner on public.payments;
create policy payments_select_owner
  on public.payments
  for select
  using (public.is_tenant_member(tenant_id));

drop policy if exists payments_write_owner on public.payments;
create policy payments_write_owner
  on public.payments
  for all
  using (public.is_tenant_owner(tenant_id))
  with check (public.is_tenant_owner(tenant_id));

alter table public.wallet_balances
  add column if not exists balance_cents bigint not null default 0;

update public.wallet_balances
set balance_cents = coalesce(balance_cents, available_cents, 0),
    available_cents = coalesce(balance_cents, available_cents, 0)
where balance_cents is distinct from coalesce(available_cents, 0);

alter table public.wallet_balances
  drop constraint if exists wallet_balances_non_negative;

alter table public.wallet_balances
  add constraint wallet_balances_non_negative
    check (
      balance_cents >= 0
      and available_cents >= 0
      and pending_cents >= 0
    );

alter table public.merchant_settings
  drop constraint if exists merchant_settings_team_is_array;

alter table public.merchant_settings
  alter column team set default '{"members":[]}'::jsonb;

update public.merchant_settings
set team = jsonb_build_object(
  'members',
  case
    when jsonb_typeof(team) = 'array' then team
    when jsonb_typeof(team) = 'object' and team ? 'members' then team->'members'
    else '[]'::jsonb
  end
)
where jsonb_typeof(team) is distinct from 'object'
   or not (team ? 'members');

alter table public.merchant_settings
  add constraint merchant_settings_team_is_object
    check (jsonb_typeof(team) = 'object');

create or replace function public.merchant_wallet_topup(
  p_tenant_id text,
  p_amount_cents bigint,
  p_reference text default null,
  p_metadata jsonb default '{}'::jsonb
)
returns table (
  transaction_id uuid,
  balance_cents bigint,
  created_at timestamptz
)
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_balance_cents bigint;
  v_transaction_id uuid;
  v_created_at timestamptz;
begin
  if p_amount_cents is null or p_amount_cents <= 0 then
    raise exception 'amount_cents must be a positive integer';
  end if;

  insert into public.wallet_balances (
    tenant_id,
    balance_cents,
    available_cents,
    pending_cents
  )
  values (p_tenant_id, 0, 0, 0)
  on conflict (tenant_id) do nothing;

  select coalesce(balance_cents, available_cents, 0)
  into v_balance_cents
  from public.wallet_balances
  where tenant_id = p_tenant_id
  for update;

  v_balance_cents := coalesce(v_balance_cents, 0) + p_amount_cents;

  update public.wallet_balances
  set balance_cents = v_balance_cents,
      available_cents = v_balance_cents,
      updated_at = now()
  where tenant_id = p_tenant_id;

  insert into public.wallet_transactions (
    tenant_id,
    kind,
    amount_cents,
    balance_after_cents,
    reference,
    metadata
  )
  values (
    p_tenant_id,
    'topup',
    p_amount_cents,
    v_balance_cents,
    p_reference,
    coalesce(p_metadata, '{}'::jsonb)
  )
  returning id, wallet_transactions.created_at
  into v_transaction_id, v_created_at;

  return query
  select v_transaction_id, v_balance_cents, v_created_at;
end;
$$;

revoke all on function public.merchant_wallet_topup(text, bigint, text, jsonb) from public;
grant execute on function public.merchant_wallet_topup(text, bigint, text, jsonb) to authenticated;
