do $$
begin
  if not exists (select 1 from pg_type where typname = 'message_content_type') then
    create type public.message_content_type as enum (
      'text',
      'image',
      'campaign-reference'
    );
  end if;
end
$$;

create table if not exists public.threads (
  id uuid primary key default gen_random_uuid(),
  merchant_user_id uuid not null references auth.users(id) on delete cascade,
  creator_user_id uuid not null references auth.users(id) on delete cascade,
  merchant_id uuid references public.merchants(id) on delete set null,
  creator_id uuid references public.creators(id) on delete set null,
  campaign_id uuid references public.campaigns(id) on delete set null,
  last_message_preview text,
  last_message_sender_id uuid references auth.users(id) on delete set null,
  last_message_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.threads(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  sender_role public.user_role not null,
  content text not null default '',
  content_type public.message_content_type not null default 'text',
  attachments jsonb not null default '[]'::jsonb,
  campaign_ref jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint messages_attachments_is_array check (jsonb_typeof(attachments) = 'array'),
  constraint messages_campaign_ref_is_object
    check (campaign_ref is null or jsonb_typeof(campaign_ref) = 'object')
);

create index if not exists idx_threads_merchant_user_id on public.threads (merchant_user_id);
create index if not exists idx_threads_creator_user_id on public.threads (creator_user_id);
create index if not exists idx_threads_campaign_id on public.threads (campaign_id);
create index if not exists idx_messages_thread_created_at_desc
  on public.messages (thread_id, created_at desc);

alter table public.threads enable row level security;
alter table public.messages enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_trigger
    where tgname = 'set_threads_updated_at'
      and tgrelid = 'public.threads'::regclass
  ) then
    create trigger set_threads_updated_at
      before update on public.threads
      for each row
      execute function public.trigger_set_updated_at();
  end if;

  if not exists (
    select 1 from pg_trigger
    where tgname = 'set_messages_updated_at'
      and tgrelid = 'public.messages'::regclass
  ) then
    create trigger set_messages_updated_at
      before update on public.messages
      for each row
      execute function public.trigger_set_updated_at();
  end if;
end
$$;
