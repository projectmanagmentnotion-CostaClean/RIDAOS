-- DRAFT ONLY — NOT APPLIED TO SUPABASE QA.
-- Before promotion to a migration, create a numbered file with the Supabase CLI.
-- Problem/evidence: checkout lacks an independent consent, audit, and withdrawal model.
-- Scope: private consent evidence only; no campaigns, sends, tracking, imports, outbox
-- access, or transport configuration.
-- Rollback: only before consent capture. After capture, use an approved retention/erasure
-- procedure rather than dropping evidence.

create table if not exists dti_private.dti_marketing_contacts (
  id uuid primary key default gen_random_uuid(),
  email_normalized text not null unique check (email_normalized = lower(btrim(email_normalized))),
  status text not null check (status in ('subscribed', 'unsubscribed')),
  subscribed_at timestamptz not null,
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((status = 'subscribed' and unsubscribed_at is null)
    or (status = 'unsubscribed' and unsubscribed_at is not null))
);

create table if not exists dti_private.dti_marketing_consent_events (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid not null references dti_private.dti_marketing_contacts(id) on delete restrict,
  event_type text not null check (event_type in ('consented', 'unsubscribed')),
  purpose_code text not null check (purpose_code = 'ridaos_print_updates'),
  notice_version text,
  notice_text text,
  notice_sha256 text,
  source text not null check (source in ('dti_checkout', 'email_unsubscribe')),
  order_id uuid references public.dti_orders(id) on delete set null,
  idempotency_key text not null unique,
  created_at timestamptz not null default now(),
  check (
    (event_type = 'consented'
      and notice_version is not null and length(notice_version) between 1 and 100
      and notice_text is not null and length(notice_text) between 1 and 500
      and notice_sha256 ~ '^[0-9a-f]{64}$' and source = 'dti_checkout')
    or (event_type = 'unsubscribed' and notice_version is null and notice_text is null
      and notice_sha256 is null and source = 'email_unsubscribe')
  )
);

create unique index if not exists dti_marketing_one_consent_per_order_idx
  on dti_private.dti_marketing_consent_events(order_id) where event_type = 'consented';

alter table dti_private.dti_marketing_contacts enable row level security;
alter table dti_private.dti_marketing_consent_events enable row level security;
revoke all on dti_private.dti_marketing_contacts from public, anon, authenticated, service_role;
revoke all on dti_private.dti_marketing_consent_events from public, anon, authenticated, service_role;

create or replace function dti_private.record_dti_marketing_consent(
  p_order_id uuid, p_notice_version text, p_notice_text text, p_notice_sha256 text
)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_order public.dti_orders%rowtype;
  v_email text;
  v_contact dti_private.dti_marketing_contacts%rowtype;
  v_event dti_private.dti_marketing_consent_events%rowtype;
  v_now timestamptz := pg_catalog.clock_timestamp();
  v_key text := 'dti-marketing-consent:' || p_order_id::text;
begin
  if p_order_id is null or p_notice_version is null or length(p_notice_version) not between 1 and 100
    or p_notice_text is null or length(p_notice_text) not between 1 and 500
    or p_notice_sha256 is null or p_notice_sha256 !~ '^[0-9a-f]{64}$' then
    raise exception using errcode = '22023', message = 'invalid_marketing_consent';
  end if;
  select * into v_order from public.dti_orders where id = p_order_id for update;
  if not found then raise exception using errcode = 'P0002', message = 'order_not_found'; end if;
  v_email := lower(btrim(v_order.customer_email));
  if v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then
    raise exception using errcode = '22023', message = 'invalid_order_email';
  end if;
  select * into v_event from dti_private.dti_marketing_consent_events
    where order_id = p_order_id and event_type = 'consented';
  if found then
    select * into v_contact from dti_private.dti_marketing_contacts where id = v_event.contact_id;
    if v_contact.email_normalized = v_email and v_event.notice_version = p_notice_version
      and v_event.notice_text = p_notice_text and v_event.notice_sha256 = p_notice_sha256 then
      return pg_catalog.jsonb_build_object('ok', true, 'replayed', true, 'status', v_contact.status);
    end if;
    raise exception using errcode = '23505', message = 'marketing_consent_idempotency_conflict';
  end if;

  insert into dti_private.dti_marketing_contacts(email_normalized, status, subscribed_at, unsubscribed_at, created_at, updated_at)
    values (v_email, 'subscribed', v_now, null, v_now, v_now)
    on conflict (email_normalized) do update
      set status = 'subscribed', subscribed_at = excluded.subscribed_at,
          unsubscribed_at = null, updated_at = excluded.updated_at
    returning * into v_contact;
  insert into dti_private.dti_marketing_consent_events(
    contact_id, event_type, purpose_code, notice_version, notice_text, notice_sha256,
    source, order_id, idempotency_key, created_at
  ) values (
    v_contact.id, 'consented', 'ridaos_print_updates', p_notice_version, p_notice_text, p_notice_sha256,
    'dti_checkout', p_order_id, v_key, v_now
  );
  return pg_catalog.jsonb_build_object('ok', true, 'replayed', false, 'status', 'subscribed');
end;
$$;

create or replace function dti_private.unsubscribe_dti_marketing_contact(p_contact_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_contact dti_private.dti_marketing_contacts%rowtype;
  v_now timestamptz := pg_catalog.clock_timestamp();
begin
  select * into v_contact from dti_private.dti_marketing_contacts where id = p_contact_id for update;
  if not found then return pg_catalog.jsonb_build_object('ok', true, 'changed', false); end if;
  if v_contact.status = 'unsubscribed' then return pg_catalog.jsonb_build_object('ok', true, 'changed', false); end if;
  update dti_private.dti_marketing_contacts
    set status = 'unsubscribed', unsubscribed_at = v_now, updated_at = v_now where id = p_contact_id;
  insert into dti_private.dti_marketing_consent_events(
    contact_id, event_type, purpose_code, source, order_id, idempotency_key, created_at
  ) values (
    p_contact_id, 'unsubscribed', 'ridaos_print_updates', 'email_unsubscribe', null,
    'dti-marketing-unsubscribe:' || p_contact_id::text || ':' || v_now::text, v_now
  );
  return pg_catalog.jsonb_build_object('ok', true, 'changed', true);
end;
$$;

revoke all on function dti_private.record_dti_marketing_consent(uuid, text, text, text) from public, anon, authenticated;
grant execute on function dti_private.record_dti_marketing_consent(uuid, text, text, text) to service_role;
revoke all on function dti_private.unsubscribe_dti_marketing_contact(uuid) from public, anon, authenticated;
grant execute on function dti_private.unsubscribe_dti_marketing_contact(uuid) to service_role;

create or replace function public.dti_record_marketing_consent(
  p_order_id uuid, p_notice_version text, p_notice_text text, p_notice_sha256 text
)
returns jsonb language sql security invoker set search_path = '' as $$
  select dti_private.record_dti_marketing_consent(p_order_id, p_notice_version, p_notice_text, p_notice_sha256);
$$;
create or replace function public.dti_unsubscribe_marketing_contact(p_contact_id uuid)
returns jsonb language sql security invoker set search_path = '' as $$
  select dti_private.unsubscribe_dti_marketing_contact(p_contact_id);
$$;
revoke all on function public.dti_record_marketing_consent(uuid, text, text, text) from public, anon, authenticated;
grant execute on function public.dti_record_marketing_consent(uuid, text, text, text) to service_role;
revoke all on function public.dti_unsubscribe_marketing_contact(uuid) from public, anon, authenticated;
grant execute on function public.dti_unsubscribe_marketing_contact(uuid) to service_role;
