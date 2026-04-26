create table if not exists public.agent_runs (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  input_ref text,
  input_hash text not null,
  output jsonb not null default '{}'::jsonb,
  model text,
  latency_ms integer,
  cost_usd_cents integer,
  created_at timestamptz not null default now(),
  constraint agent_runs_output_is_object check (jsonb_typeof(output) = 'object')
);

create index if not exists idx_agent_runs_kind_input_hash
  on public.agent_runs (kind, input_hash);

alter table public.agent_runs enable row level security;
