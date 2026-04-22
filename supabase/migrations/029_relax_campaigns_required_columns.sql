-- 029 — relax campaigns required columns that TS Campaign type doesn't expose.
-- Original 004_campaigns.sql declared category/commission_split/tier_target/
-- content_type/platform as NOT NULL (goal.md §5.1 shape), but lib/data/types.ts
-- doesn't include them, so the wizard POST can't populate those fields.
-- Relax to nullable with sensible defaults so POST /api/merchant/campaigns works.

alter table public.campaigns
  alter column category         set default 'general',
  alter column category         drop not null,
  alter column commission_split drop not null,
  alter column tier_target      drop not null,
  alter column content_type     drop not null,
  alter column platform         drop not null;
