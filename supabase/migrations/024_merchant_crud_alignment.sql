alter table public.locations
  add column if not exists status text not null default 'open',
  add column if not exists image_url text,
  add column if not exists email text;

alter table public.locations
  drop constraint if exists locations_status_check;

alter table public.locations
  add constraint locations_status_check
  check (status in ('open', 'closed'));

alter table public.creators
  add column if not exists name text,
  add column if not exists avatar_url text,
  add column if not exists bio text,
  add column if not exists push_score integer not null default 0,
  add column if not exists instagram_followers integer not null default 0,
  add column if not exists campaigns_completed integer not null default 0;

alter table public.applications
  add column if not exists decided_at timestamptz,
  add column if not exists decided_by uuid references auth.users(id) on delete set null,
  add column if not exists match_score integer,
  add column if not exists sample_urls text[] not null default '{}'::text[];

create index if not exists idx_applications_decided_at
  on public.applications (decided_at desc);

create index if not exists idx_applications_match_score
  on public.applications (match_score desc);

update public.locations
   set status = coalesce(nullif(status, ''), 'open');

update public.creators
   set name = coalesce(name, initcap(replace(handle::text, '-', ' '))),
       push_score = coalesce(push_score, 0),
       instagram_followers = coalesce(instagram_followers, 0),
       campaigns_completed = coalesce(campaigns_completed, 0)
 where name is null
    or push_score is null
    or instagram_followers is null
    or campaigns_completed is null;

update public.creators
   set name = coalesce(name, 'Maya Johnson'),
       avatar_url = coalesce(
         avatar_url,
         'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=256&q=80'
       ),
       bio = coalesce(
         bio,
         'NYC coffee and lifestyle creator focused on authentic neighborhood stories.'
       ),
       push_score = coalesce(push_score, 47),
       instagram_followers = coalesce(instagram_followers, 3100),
       campaigns_completed = coalesce(campaigns_completed, 4)
 where id = '22222222-2222-2222-2222-222222222222';

update public.applications
   set sample_urls = coalesce(sample_urls, '{}'::text[]);
