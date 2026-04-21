# Supabase Data Foundation

## Apply Order

Apply migrations in lexical order from [`supabase/migrations`](/Users/z/Documents/GitHub/Worktress%20for%20all/Push-test/elastic-merkle-4dd8d6/supabase/migrations): `001_init_extensions.sql` through `018_seed_demo.sql`.

## Domains

### Core tenancy
- `tenants`: tenant root record keyed by text id (`demo-tenant-001` in local/demo)
- `merchants`: tenant owner linkage to `auth.users`
- `merchant_settings`: tenant-scoped merchant profile, team, API key, and notification preferences

### Campaigns and offers
- `campaigns`: merchant campaign root
- `campaign_locations`: campaign-to-location junction
- `hero_offers`: one canonical hero offer per campaign
- `applications`: creator applications into campaigns

### Attribution
- `locations`: tenant storefronts with business names, geo, and hours JSON
- `qr_codes`: creator/campaign QR bindings and cached counters
- `qr_scans`: raw scan events
- `ai_verifications`: OCR and verification decisions
- `offer_redemptions`: post-verification offer redemption records
- `agent_runs`: OCR and attribution audit/cache records

### Messaging and notifications
- `threads`: creator/merchant thread roots
- `messages`: thread messages, attachments, and campaign refs
- `notifications`: recipient-scoped inbox items

### Billing
- `billing_invoices`: tenant invoice records
- `billing_payment_methods`: stored payment method metadata
- `wallet_balances`: tenant wallet aggregate
- `wallet_transactions`: immutable wallet ledger

## Required Env Vars

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ANTHROPIC_API_KEY`

## Local Reset

If Supabase CLI is installed, run `supabase db reset` from the repo root to rebuild the local database from scratch. If you are applying manually, recreate the database and execute the migration files in `supabase/migrations/` from `001` upward.

`createServerSupabaseClient()` from [`lib/supabase-server.ts`](/Users/z/Documents/GitHub/Worktress%20for%20all/Push-test/elastic-merkle-4dd8d6/lib/supabase-server.ts) should be used by authenticated route handlers and server components that must respect RLS. `supabaseService()` from [`lib/supabase/service.ts`](/Users/z/Documents/GitHub/Worktress%20for%20all/Push-test/elastic-merkle-4dd8d6/lib/supabase/service.ts) is server-only and bypasses RLS via the service role for public scan/verify flows, backfills, and admin automation.
