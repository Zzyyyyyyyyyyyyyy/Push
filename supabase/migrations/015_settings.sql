create table if not exists public.merchant_settings (
  tenant_id text primary key references public.tenants(id) on delete cascade,
  profile jsonb not null default '{}'::jsonb,
  team jsonb not null default '[]'::jsonb,
  api_keys jsonb not null default '{}'::jsonb,
  notification_prefs jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint merchant_settings_profile_is_object check (jsonb_typeof(profile) = 'object'),
  constraint merchant_settings_team_is_array check (jsonb_typeof(team) = 'array'),
  constraint merchant_settings_api_keys_is_object check (jsonb_typeof(api_keys) = 'object'),
  constraint merchant_settings_notification_prefs_is_object
    check (jsonb_typeof(notification_prefs) = 'object')
);

alter table public.merchant_settings enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_trigger
    where tgname = 'set_merchant_settings_updated_at'
      and tgrelid = 'public.merchant_settings'::regclass
  ) then
    create trigger set_merchant_settings_updated_at
      before update on public.merchant_settings
      for each row
      execute function public.trigger_set_updated_at();
  end if;
end
$$;
