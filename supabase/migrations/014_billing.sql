create table if not exists public.billing_invoices (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null references public.tenants(id) on delete cascade,
  merchant_id uuid references public.merchants(id) on delete set null,
  status text not null default 'open',
  subtotal_cents bigint not null default 0,
  fees_cents bigint not null default 0,
  total_cents bigint not null default 0,
  issued_at timestamptz not null default now(),
  due_at timestamptz,
  paid_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint billing_invoices_metadata_is_object check (jsonb_typeof(metadata) = 'object')
);

create table if not exists public.billing_payment_methods (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  provider text not null,
  provider_ref text not null,
  brand text,
  last4 text,
  exp_month smallint,
  exp_year smallint,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint billing_payment_methods_provider_ref_unique unique (provider, provider_ref)
);

create table if not exists public.wallet_balances (
  tenant_id text primary key references public.tenants(id) on delete cascade,
  available_cents bigint not null default 0,
  pending_cents bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint wallet_balances_non_negative check (available_cents >= 0 and pending_cents >= 0)
);

create table if not exists public.wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null references public.tenants(id) on delete cascade,
  invoice_id uuid references public.billing_invoices(id) on delete set null,
  kind text not null,
  amount_cents bigint not null,
  balance_after_cents bigint,
  reference text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint wallet_transactions_metadata_is_object check (jsonb_typeof(metadata) = 'object')
);

create index if not exists idx_billing_invoices_tenant_id on public.billing_invoices (tenant_id);
create index if not exists idx_billing_payment_methods_merchant_id
  on public.billing_payment_methods (merchant_id);
create index if not exists idx_wallet_transactions_tenant_id_created_at_desc
  on public.wallet_transactions (tenant_id, created_at desc);

alter table public.billing_invoices enable row level security;
alter table public.billing_payment_methods enable row level security;
alter table public.wallet_balances enable row level security;
alter table public.wallet_transactions enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_trigger
    where tgname = 'set_billing_invoices_updated_at'
      and tgrelid = 'public.billing_invoices'::regclass
  ) then
    create trigger set_billing_invoices_updated_at
      before update on public.billing_invoices
      for each row
      execute function public.trigger_set_updated_at();
  end if;

  if not exists (
    select 1 from pg_trigger
    where tgname = 'set_billing_payment_methods_updated_at'
      and tgrelid = 'public.billing_payment_methods'::regclass
  ) then
    create trigger set_billing_payment_methods_updated_at
      before update on public.billing_payment_methods
      for each row
      execute function public.trigger_set_updated_at();
  end if;

  if not exists (
    select 1 from pg_trigger
    where tgname = 'set_wallet_balances_updated_at'
      and tgrelid = 'public.wallet_balances'::regclass
  ) then
    create trigger set_wallet_balances_updated_at
      before update on public.wallet_balances
      for each row
      execute function public.trigger_set_updated_at();
  end if;
end
$$;
