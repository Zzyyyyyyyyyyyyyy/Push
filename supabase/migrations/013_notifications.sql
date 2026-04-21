create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null,
  title text not null,
  body text not null,
  link text,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_notifications_recipient_user_id
  on public.notifications (recipient_user_id, created_at desc);

alter table public.notifications enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_trigger
    where tgname = 'set_notifications_updated_at'
      and tgrelid = 'public.notifications'::regclass
  ) then
    create trigger set_notifications_updated_at
      before update on public.notifications
      for each row
      execute function public.trigger_set_updated_at();
  end if;
end
$$;
