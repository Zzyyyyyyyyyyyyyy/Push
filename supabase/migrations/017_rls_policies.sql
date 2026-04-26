create or replace function public.current_tenant_id()
returns text
language sql
stable
as $$
  select coalesce(
    nullif(auth.jwt() -> 'app_metadata' ->> 'tenant_id', ''),
    'demo-tenant-001'
  )
$$;

create or replace function public.current_tenant_role()
returns text
language sql
stable
as $$
  select coalesce(
    nullif(auth.jwt() -> 'app_metadata' ->> 'tenant_role', ''),
    'owner'
  )
$$;

create or replace function public.current_app_role()
returns text
language sql
stable
as $$
  select coalesce(
    nullif(auth.jwt() -> 'app_metadata' ->> 'role', ''),
    nullif(auth.jwt() -> 'app_metadata' ->> 'user_role', '')
  )
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select public.current_app_role() = 'admin'
$$;

create or replace function public.is_tenant_member(target_tenant_id text)
returns boolean
language sql
stable
as $$
  select auth.uid() is not null
    and (
      public.is_admin()
      or public.current_tenant_id() = target_tenant_id
    )
$$;

create or replace function public.is_tenant_owner(target_tenant_id text)
returns boolean
language sql
stable
as $$
  select auth.uid() is not null
    and (
      public.is_admin()
      or (
        public.current_tenant_id() = target_tenant_id
        and public.current_tenant_role() in ('owner', 'admin')
      )
    )
$$;

create or replace function public.can_access_thread(target_thread_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.threads thread_row
    where thread_row.id = target_thread_id
      and auth.uid() in (thread_row.merchant_user_id, thread_row.creator_user_id)
  )
$$;

revoke all on function public.current_tenant_id() from public;
revoke all on function public.current_tenant_role() from public;
revoke all on function public.current_app_role() from public;
revoke all on function public.is_admin() from public;
revoke all on function public.is_tenant_member(text) from public;
revoke all on function public.is_tenant_owner(text) from public;
revoke all on function public.can_access_thread(uuid) from public;
grant execute on function public.current_tenant_id() to authenticated;
grant execute on function public.current_tenant_role() to authenticated;
grant execute on function public.current_app_role() to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_tenant_member(text) to authenticated;
grant execute on function public.is_tenant_owner(text) to authenticated;
grant execute on function public.can_access_thread(uuid) to authenticated;

drop policy if exists tenants_select_member on public.tenants;
create policy tenants_select_member
  on public.tenants
  for select
  using (public.is_tenant_member(id));

drop policy if exists tenants_write_owner on public.tenants;
create policy tenants_write_owner
  on public.tenants
  for all
  using (public.is_tenant_owner(id))
  with check (public.is_tenant_owner(id));

drop policy if exists locations_select_member_or_active_campaign on public.locations;
create policy locations_select_member_or_active_campaign
  on public.locations
  for select
  using (
    public.is_tenant_member(tenant_id)
    or exists (
      select 1
      from public.campaign_locations campaign_location
      join public.campaigns campaign_row
        on campaign_row.id = campaign_location.campaign_id
      where campaign_location.location_id = locations.id
        and campaign_row.status = 'active'
    )
  );

drop policy if exists locations_write_owner on public.locations;
create policy locations_write_owner
  on public.locations
  for all
  using (public.is_tenant_owner(tenant_id))
  with check (public.is_tenant_owner(tenant_id));

drop policy if exists campaigns_select_own_tenant_or_active on public.campaigns;
create policy campaigns_select_own_tenant_or_active
  on public.campaigns
  for select
  using (
    public.is_tenant_member(tenant_id)
    or status = 'active'
  );

drop policy if exists campaigns_write_owner on public.campaigns;
create policy campaigns_write_owner
  on public.campaigns
  for all
  using (public.is_tenant_owner(tenant_id))
  with check (public.is_tenant_owner(tenant_id));

drop policy if exists campaign_locations_select_via_campaign on public.campaign_locations;
create policy campaign_locations_select_via_campaign
  on public.campaign_locations
  for select
  using (
    exists (
      select 1
      from public.campaigns campaign_row
      where campaign_row.id = campaign_locations.campaign_id
        and (
          public.is_tenant_member(campaign_row.tenant_id)
          or campaign_row.status = 'active'
        )
    )
  );

drop policy if exists campaign_locations_write_owner on public.campaign_locations;
create policy campaign_locations_write_owner
  on public.campaign_locations
  for all
  using (
    exists (
      select 1
      from public.campaigns campaign_row
      where campaign_row.id = campaign_locations.campaign_id
        and public.is_tenant_owner(campaign_row.tenant_id)
    )
  )
  with check (
    exists (
      select 1
      from public.campaigns campaign_row
      where campaign_row.id = campaign_locations.campaign_id
        and public.is_tenant_owner(campaign_row.tenant_id)
    )
  );

drop policy if exists hero_offers_select_via_campaign on public.hero_offers;
create policy hero_offers_select_via_campaign
  on public.hero_offers
  for select
  using (
    exists (
      select 1
      from public.campaigns campaign_row
      where campaign_row.id = hero_offers.campaign_id
        and (
          public.is_tenant_member(campaign_row.tenant_id)
          or campaign_row.status = 'active'
        )
    )
  );

drop policy if exists hero_offers_write_owner on public.hero_offers;
create policy hero_offers_write_owner
  on public.hero_offers
  for all
  using (
    exists (
      select 1
      from public.campaigns campaign_row
      where campaign_row.id = hero_offers.campaign_id
        and public.is_tenant_owner(campaign_row.tenant_id)
    )
  )
  with check (
    exists (
      select 1
      from public.campaigns campaign_row
      where campaign_row.id = hero_offers.campaign_id
        and public.is_tenant_owner(campaign_row.tenant_id)
    )
  );

drop policy if exists creators_select_authenticated on public.creators;
create policy creators_select_authenticated
  on public.creators
  for select
  using (auth.uid() is not null);

drop policy if exists creators_write_self on public.creators;
create policy creators_write_self
  on public.creators
  for all
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists merchants_select_owner_or_tenant on public.merchants;
create policy merchants_select_owner_or_tenant
  on public.merchants
  for select
  using (
    owner_user_id = auth.uid()
    or public.is_tenant_member(tenant_id)
  );

drop policy if exists merchants_write_owner on public.merchants;
create policy merchants_write_owner
  on public.merchants
  for all
  using (
    owner_user_id = auth.uid()
    or public.is_tenant_owner(tenant_id)
  )
  with check (
    owner_user_id = auth.uid()
    or public.is_tenant_owner(tenant_id)
  );

drop policy if exists applications_select_own_merchant on public.applications;
create policy applications_select_own_merchant
  on public.applications
  for select
  using (
    exists (
      select 1
      from public.merchants merchant_row
      where merchant_row.id = applications.merchant_id
        and (
          merchant_row.owner_user_id = auth.uid()
          or public.is_tenant_member(merchant_row.tenant_id)
        )
    )
    or exists (
      select 1
      from public.creators creator_row
      where creator_row.id = applications.creator_id
        and creator_row.user_id = auth.uid()
    )
  );

drop policy if exists applications_insert_creator on public.applications;
create policy applications_insert_creator
  on public.applications
  for insert
  with check (
    exists (
      select 1
      from public.creators creator_row
      where creator_row.id = applications.creator_id
        and creator_row.user_id = auth.uid()
    )
  );

drop policy if exists applications_update_owner on public.applications;
create policy applications_update_owner
  on public.applications
  for update
  using (
    exists (
      select 1
      from public.merchants merchant_row
      where merchant_row.id = applications.merchant_id
        and (
          merchant_row.owner_user_id = auth.uid()
          or public.is_tenant_owner(merchant_row.tenant_id)
        )
    )
    or exists (
      select 1
      from public.creators creator_row
      where creator_row.id = applications.creator_id
        and creator_row.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.merchants merchant_row
      where merchant_row.id = applications.merchant_id
        and (
          merchant_row.owner_user_id = auth.uid()
          or public.is_tenant_owner(merchant_row.tenant_id)
        )
    )
    or exists (
      select 1
      from public.creators creator_row
      where creator_row.id = applications.creator_id
        and creator_row.user_id = auth.uid()
    )
  );

drop policy if exists qr_codes_select_owner_or_active on public.qr_codes;
create policy qr_codes_select_owner_or_active
  on public.qr_codes
  for select
  using (
    exists (
      select 1
      from public.merchants merchant_row
      where merchant_row.id = qr_codes.merchant_id
        and (
          merchant_row.owner_user_id = auth.uid()
          or public.is_tenant_member(merchant_row.tenant_id)
        )
    )
    or exists (
      select 1
      from public.campaigns campaign_row
      where campaign_row.id = qr_codes.campaign_id
        and campaign_row.status = 'active'
    )
    or exists (
      select 1
      from public.creators creator_row
      where creator_row.id = qr_codes.creator_id
        and creator_row.user_id = auth.uid()
    )
  );

drop policy if exists qr_codes_write_owner on public.qr_codes;
create policy qr_codes_write_owner
  on public.qr_codes
  for all
  using (
    exists (
      select 1
      from public.merchants merchant_row
      where merchant_row.id = qr_codes.merchant_id
        and (
          merchant_row.owner_user_id = auth.uid()
          or public.is_tenant_owner(merchant_row.tenant_id)
        )
    )
  )
  with check (
    exists (
      select 1
      from public.merchants merchant_row
      where merchant_row.id = qr_codes.merchant_id
        and (
          merchant_row.owner_user_id = auth.uid()
          or public.is_tenant_owner(merchant_row.tenant_id)
        )
    )
  );

drop policy if exists qr_scans_select_own_merchant on public.qr_scans;
create policy qr_scans_select_own_merchant
  on public.qr_scans
  for select
  using (
    exists (
      select 1
      from public.merchants merchant_row
      where merchant_row.id = qr_scans.merchant_id
        and (
          merchant_row.owner_user_id = auth.uid()
          or public.is_tenant_member(merchant_row.tenant_id)
        )
    )
  );

drop policy if exists ai_verifications_select_own_merchant on public.ai_verifications;
create policy ai_verifications_select_own_merchant
  on public.ai_verifications
  for select
  using (
    exists (
      select 1
      from public.qr_codes qr_row
      join public.merchants merchant_row
        on merchant_row.id = qr_row.merchant_id
      where qr_row.id = ai_verifications.qr_id
        and (
          merchant_row.owner_user_id = auth.uid()
          or public.is_tenant_member(merchant_row.tenant_id)
        )
    )
  );

drop policy if exists offer_redemptions_select_owner on public.offer_redemptions;
create policy offer_redemptions_select_owner
  on public.offer_redemptions
  for select
  using (
    exists (
      select 1
      from public.hero_offers hero_offer_row
      join public.campaigns campaign_row
        on campaign_row.id = hero_offer_row.campaign_id
      where hero_offer_row.id = offer_redemptions.hero_offer_id
        and public.is_tenant_member(campaign_row.tenant_id)
    )
  );

drop policy if exists offer_redemptions_write_owner on public.offer_redemptions;
create policy offer_redemptions_write_owner
  on public.offer_redemptions
  for all
  using (
    exists (
      select 1
      from public.hero_offers hero_offer_row
      join public.campaigns campaign_row
        on campaign_row.id = hero_offer_row.campaign_id
      where hero_offer_row.id = offer_redemptions.hero_offer_id
        and public.is_tenant_owner(campaign_row.tenant_id)
    )
  )
  with check (
    exists (
      select 1
      from public.hero_offers hero_offer_row
      join public.campaigns campaign_row
        on campaign_row.id = hero_offer_row.campaign_id
      where hero_offer_row.id = offer_redemptions.hero_offer_id
        and public.is_tenant_owner(campaign_row.tenant_id)
    )
  );

drop policy if exists threads_select_participant on public.threads;
create policy threads_select_participant
  on public.threads
  for select
  using (auth.uid() in (merchant_user_id, creator_user_id));

drop policy if exists threads_write_participant on public.threads;
create policy threads_write_participant
  on public.threads
  for all
  using (auth.uid() in (merchant_user_id, creator_user_id))
  with check (auth.uid() in (merchant_user_id, creator_user_id));

drop policy if exists messages_select_participant on public.messages;
create policy messages_select_participant
  on public.messages
  for select
  using (public.can_access_thread(thread_id));

drop policy if exists messages_insert_participant on public.messages;
create policy messages_insert_participant
  on public.messages
  for insert
  with check (
    sender_id = auth.uid()
    and public.can_access_thread(thread_id)
  );

drop policy if exists messages_update_participant on public.messages;
create policy messages_update_participant
  on public.messages
  for update
  using (public.can_access_thread(thread_id))
  with check (public.can_access_thread(thread_id));

drop policy if exists notifications_select_recipient on public.notifications;
create policy notifications_select_recipient
  on public.notifications
  for select
  using (recipient_user_id = auth.uid());

drop policy if exists notifications_update_recipient on public.notifications;
create policy notifications_update_recipient
  on public.notifications
  for update
  using (recipient_user_id = auth.uid())
  with check (recipient_user_id = auth.uid());

drop policy if exists billing_invoices_select_owner on public.billing_invoices;
create policy billing_invoices_select_owner
  on public.billing_invoices
  for select
  using (public.is_tenant_member(tenant_id));

drop policy if exists billing_invoices_write_owner on public.billing_invoices;
create policy billing_invoices_write_owner
  on public.billing_invoices
  for all
  using (public.is_tenant_owner(tenant_id))
  with check (public.is_tenant_owner(tenant_id));

drop policy if exists billing_payment_methods_select_owner on public.billing_payment_methods;
create policy billing_payment_methods_select_owner
  on public.billing_payment_methods
  for select
  using (
    exists (
      select 1
      from public.merchants merchant_row
      where merchant_row.id = billing_payment_methods.merchant_id
        and (
          merchant_row.owner_user_id = auth.uid()
          or public.is_tenant_member(merchant_row.tenant_id)
        )
    )
  );

drop policy if exists billing_payment_methods_write_owner on public.billing_payment_methods;
create policy billing_payment_methods_write_owner
  on public.billing_payment_methods
  for all
  using (
    exists (
      select 1
      from public.merchants merchant_row
      where merchant_row.id = billing_payment_methods.merchant_id
        and (
          merchant_row.owner_user_id = auth.uid()
          or public.is_tenant_owner(merchant_row.tenant_id)
        )
    )
  )
  with check (
    exists (
      select 1
      from public.merchants merchant_row
      where merchant_row.id = billing_payment_methods.merchant_id
        and (
          merchant_row.owner_user_id = auth.uid()
          or public.is_tenant_owner(merchant_row.tenant_id)
        )
    )
  );

drop policy if exists wallet_balances_select_owner on public.wallet_balances;
create policy wallet_balances_select_owner
  on public.wallet_balances
  for select
  using (public.is_tenant_member(tenant_id));

drop policy if exists wallet_balances_write_owner on public.wallet_balances;
create policy wallet_balances_write_owner
  on public.wallet_balances
  for all
  using (public.is_tenant_owner(tenant_id))
  with check (public.is_tenant_owner(tenant_id));

drop policy if exists wallet_transactions_select_owner on public.wallet_transactions;
create policy wallet_transactions_select_owner
  on public.wallet_transactions
  for select
  using (public.is_tenant_member(tenant_id));

drop policy if exists wallet_transactions_write_owner on public.wallet_transactions;
create policy wallet_transactions_write_owner
  on public.wallet_transactions
  for all
  using (public.is_tenant_owner(tenant_id))
  with check (public.is_tenant_owner(tenant_id));

drop policy if exists merchant_settings_select_owner on public.merchant_settings;
create policy merchant_settings_select_owner
  on public.merchant_settings
  for select
  using (public.is_tenant_member(tenant_id));

drop policy if exists merchant_settings_write_owner on public.merchant_settings;
create policy merchant_settings_write_owner
  on public.merchant_settings
  for all
  using (public.is_tenant_owner(tenant_id))
  with check (public.is_tenant_owner(tenant_id));

drop policy if exists agent_runs_select_admin on public.agent_runs;
create policy agent_runs_select_admin
  on public.agent_runs
  for select
  using (public.is_admin());
