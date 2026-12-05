-- Persistent, auditable suppression for historical or otherwise ineligible
-- customer notices. Suppression never changes delivery_status or sent_at.
-- This migration contains no QA fixture IDs and performs no data seeding.

alter table public.dti_notification_outbox
  add column if not exists send_suppressed_at timestamptz,
  add constraint dti_notification_outbox_suppression_state_check
    check (
      send_suppressed_at is null
      or (delivery_status in ('pending', 'retry') and sent_at is null and claimed_at is null)
    );

create index if not exists dti_notification_outbox_send_eligible_idx
  on public.dti_notification_outbox(available_at, created_at)
  where delivery_status in ('pending', 'retry') and send_suppressed_at is null;

create table dti_private.dti_notification_suppressions (
  id uuid primary key default pg_catalog.gen_random_uuid(),
  outbox_id uuid not null references public.dti_notification_outbox(id) on delete restrict,
  action text not null check (action in ('suppressed', 'metadata_amended')),
  reason_code text not null check (reason_code ~ '^[a-z0-9_.-]{3,80}$'),
  actor_user_id uuid not null references auth.users(id) on delete restrict,
  occurred_at timestamptz not null default pg_catalog.clock_timestamp(),
  evidence_reference text not null check (evidence_reference ~ '^[A-Za-z0-9._:/-]{1,160}$'),
  operation_key text not null unique check (operation_key ~ '^[A-Za-z0-9_-]{16,100}$')
);

create unique index dti_notification_suppressions_one_initial_event_idx
  on dti_private.dti_notification_suppressions(outbox_id)
  where action = 'suppressed';
create index dti_notification_suppressions_history_idx
  on dti_private.dti_notification_suppressions(outbox_id, occurred_at desc, id desc);
create index dti_notification_suppressions_actor_idx
  on dti_private.dti_notification_suppressions(actor_user_id, occurred_at desc);

alter table dti_private.dti_notification_suppressions enable row level security;
revoke all on dti_private.dti_notification_suppressions from public, anon, authenticated, service_role;
grant select on dti_private.dti_notification_suppressions to service_role;
grant usage on schema dti_private to service_role;

create or replace function dti_private.reject_dti_notification_suppression_history_mutation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  raise exception using errcode = '55000', message = 'notification_suppression_history_is_append_only';
end;
$$;
revoke all on function dti_private.reject_dti_notification_suppression_history_mutation()
  from public, anon, authenticated, service_role;

create trigger dti_notification_suppressions_append_only
  before update or delete on dti_private.dti_notification_suppressions
  for each row execute function dti_private.reject_dti_notification_suppression_history_mutation();

create or replace function dti_private.enforce_dti_notification_suppression_flag()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.send_suppressed_at is not null and new.send_suppressed_at is distinct from old.send_suppressed_at then
    raise exception using errcode = '55000', message = 'notification_suppression_cannot_be_cleared';
  end if;

  if old.send_suppressed_at is null and new.send_suppressed_at is not null and not exists (
    select 1
    from dti_private.dti_notification_suppressions s
    where s.outbox_id = new.id and s.action = 'suppressed'
  ) then
    raise exception using errcode = '23514', message = 'notification_suppression_audit_required';
  end if;

  return new;
end;
$$;
revoke all on function dti_private.enforce_dti_notification_suppression_flag()
  from public, anon, authenticated, service_role;

create trigger dti_notification_outbox_suppression_guard
  before update of send_suppressed_at on public.dti_notification_outbox
  for each row execute function dti_private.enforce_dti_notification_suppression_flag();

create or replace function dti_private.suppress_dti_customer_notification(
  p_outbox_id uuid,
  p_actor_user_id uuid,
  p_reason_code text,
  p_evidence_reference text,
  p_operation_key text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_outbox public.dti_notification_outbox%rowtype;
  v_existing dti_private.dti_notification_suppressions%rowtype;
  v_now timestamptz := pg_catalog.clock_timestamp();
begin
  if p_actor_user_id is null or not exists (
    select 1 from public.dti_staff_permissions p
    where p.user_id = p_actor_user_id and p.permission = 'manage_notifications'
  ) then
    raise exception using errcode = '42501', message = 'insufficient_staff_permission';
  end if;
  if p_reason_code is null or p_reason_code !~ '^[a-z0-9_.-]{3,80}$'
    or p_evidence_reference is null or p_evidence_reference !~ '^[A-Za-z0-9._:/-]{1,160}$'
    or p_operation_key is null or p_operation_key !~ '^[A-Za-z0-9_-]{16,100}$' then
    raise exception using errcode = '22023', message = 'invalid_suppression_request';
  end if;

  select * into v_existing from dti_private.dti_notification_suppressions s
  where s.operation_key = p_operation_key;
  if found then
    if v_existing.outbox_id = p_outbox_id and v_existing.actor_user_id = p_actor_user_id
      and v_existing.action = 'suppressed' and v_existing.reason_code = p_reason_code
      and v_existing.evidence_reference = p_evidence_reference then
      return pg_catalog.jsonb_build_object('ok', true, 'replayed', true, 'suppressed', true);
    end if;
    raise exception using errcode = '23505', message = 'suppression_idempotency_key_conflict';
  end if;

  select * into v_outbox from public.dti_notification_outbox o
  where o.id = p_outbox_id for update;
  if not found then
    raise exception using errcode = 'P0002', message = 'notification_not_found';
  end if;

  -- Recheck after the row lock so concurrent replays return idempotently.
  select * into v_existing from dti_private.dti_notification_suppressions s
  where s.operation_key = p_operation_key;
  if found then
    if v_existing.outbox_id = p_outbox_id and v_existing.actor_user_id = p_actor_user_id
      and v_existing.action = 'suppressed' and v_existing.reason_code = p_reason_code
      and v_existing.evidence_reference = p_evidence_reference then
      return pg_catalog.jsonb_build_object('ok', true, 'replayed', true, 'suppressed', true);
    end if;
    raise exception using errcode = '23505', message = 'suppression_idempotency_key_conflict';
  end if;

  if v_outbox.send_suppressed_at is not null then
    raise exception using errcode = '23505', message = 'notification_already_suppressed';
  end if;
  if v_outbox.delivery_status not in ('pending', 'retry')
    or v_outbox.sent_at is not null or v_outbox.claimed_at is not null then
    raise exception using errcode = '40001', message = 'notification_state_conflict';
  end if;

  -- Audit first so the outbox trigger can require provenance in this transaction.
  insert into dti_private.dti_notification_suppressions(
    outbox_id, action, reason_code, actor_user_id, occurred_at, evidence_reference, operation_key
  ) values (
    p_outbox_id, 'suppressed', p_reason_code, p_actor_user_id, v_now, p_evidence_reference, p_operation_key
  );

  update public.dti_notification_outbox o
  set send_suppressed_at = v_now
  where o.id = p_outbox_id and o.send_suppressed_at is null
    and o.delivery_status in ('pending', 'retry') and o.sent_at is null and o.claimed_at is null;
  if not found then
    raise exception using errcode = '40001', message = 'notification_state_conflict';
  end if;

  return pg_catalog.jsonb_build_object('ok', true, 'replayed', false, 'suppressed', true);
end;
$$;

create or replace function dti_private.amend_dti_notification_suppression(
  p_outbox_id uuid,
  p_actor_user_id uuid,
  p_reason_code text,
  p_evidence_reference text,
  p_operation_key text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_outbox public.dti_notification_outbox%rowtype;
  v_existing dti_private.dti_notification_suppressions%rowtype;
begin
  if p_actor_user_id is null or not exists (
    select 1 from public.dti_staff_permissions p
    where p.user_id = p_actor_user_id and p.permission = 'manage_notifications'
  ) then
    raise exception using errcode = '42501', message = 'insufficient_staff_permission';
  end if;
  if p_reason_code is null or p_reason_code !~ '^[a-z0-9_.-]{3,80}$'
    or p_evidence_reference is null or p_evidence_reference !~ '^[A-Za-z0-9._:/-]{1,160}$'
    or p_operation_key is null or p_operation_key !~ '^[A-Za-z0-9_-]{16,100}$' then
    raise exception using errcode = '22023', message = 'invalid_suppression_request';
  end if;

  select * into v_existing from dti_private.dti_notification_suppressions s
  where s.operation_key = p_operation_key;
  if found then
    if v_existing.outbox_id = p_outbox_id and v_existing.actor_user_id = p_actor_user_id
      and v_existing.action = 'metadata_amended' and v_existing.reason_code = p_reason_code
      and v_existing.evidence_reference = p_evidence_reference then
      return pg_catalog.jsonb_build_object('ok', true, 'replayed', true, 'suppressed', true);
    end if;
    raise exception using errcode = '23505', message = 'suppression_idempotency_key_conflict';
  end if;

  select * into v_outbox from public.dti_notification_outbox o
  where o.id = p_outbox_id for update;
  if not found or v_outbox.send_suppressed_at is null then
    raise exception using errcode = 'P0002', message = 'suppression_not_found';
  end if;

  select * into v_existing from dti_private.dti_notification_suppressions s
  where s.operation_key = p_operation_key;
  if found then
    if v_existing.outbox_id = p_outbox_id and v_existing.actor_user_id = p_actor_user_id
      and v_existing.action = 'metadata_amended' and v_existing.reason_code = p_reason_code
      and v_existing.evidence_reference = p_evidence_reference then
      return pg_catalog.jsonb_build_object('ok', true, 'replayed', true, 'suppressed', true);
    end if;
    raise exception using errcode = '23505', message = 'suppression_idempotency_key_conflict';
  end if;

  insert into dti_private.dti_notification_suppressions(
    outbox_id, action, reason_code, actor_user_id, evidence_reference, operation_key
  ) values (
    p_outbox_id, 'metadata_amended', p_reason_code, p_actor_user_id, p_evidence_reference, p_operation_key
  );
  return pg_catalog.jsonb_build_object('ok', true, 'replayed', false, 'suppressed', true);
end;
$$;

revoke all on function dti_private.suppress_dti_customer_notification(uuid, uuid, text, text, text)
  from public, anon, authenticated;
grant execute on function dti_private.suppress_dti_customer_notification(uuid, uuid, text, text, text)
  to service_role;
revoke all on function dti_private.amend_dti_notification_suppression(uuid, uuid, text, text, text)
  from public, anon, authenticated;
grant execute on function dti_private.amend_dti_notification_suppression(uuid, uuid, text, text, text)
  to service_role;

create or replace function public.dti_suppress_customer_notification(
  p_outbox_id uuid, p_actor_user_id uuid, p_reason_code text,
  p_evidence_reference text, p_operation_key text
)
returns jsonb
language sql
security invoker
set search_path = ''
as $$
  select dti_private.suppress_dti_customer_notification(
    p_outbox_id, p_actor_user_id, p_reason_code, p_evidence_reference, p_operation_key
  );
$$;

create or replace function public.dti_amend_customer_notification_suppression(
  p_outbox_id uuid, p_actor_user_id uuid, p_reason_code text,
  p_evidence_reference text, p_operation_key text
)
returns jsonb
language sql
security invoker
set search_path = ''
as $$
  select dti_private.amend_dti_notification_suppression(
    p_outbox_id, p_actor_user_id, p_reason_code, p_evidence_reference, p_operation_key
  );
$$;

revoke all on function public.dti_suppress_customer_notification(uuid, uuid, text, text, text)
  from public, anon, authenticated;
grant execute on function public.dti_suppress_customer_notification(uuid, uuid, text, text, text)
  to service_role;
revoke all on function public.dti_amend_customer_notification_suppression(uuid, uuid, text, text, text)
  from public, anon, authenticated;
grant execute on function public.dti_amend_customer_notification_suppression(uuid, uuid, text, text, text)
  to service_role;

create or replace function dti_private.claim_dti_customer_notifications(
  p_batch_size integer default 10,
  p_now timestamptz default now()
)
returns table (
  id uuid,
  order_id uuid,
  source_event_id uuid,
  notification_key text,
  attempt_count integer
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Suppressed notices cannot be processed or revived by lease expiry.
  update public.dti_notification_outbox as outbox
  set delivery_status = 'uncertain', uncertain_at = p_now, claimed_at = null,
      last_error_code = 'worker_lease_expired'
  where outbox.delivery_status = 'processing'
    and outbox.claimed_at < p_now - interval '10 minutes'
    and outbox.send_suppressed_at is null;

  return query
  with candidates as (
    select outbox.id
    from public.dti_notification_outbox as outbox
    where outbox.delivery_status in ('pending', 'retry')
      and outbox.send_suppressed_at is null
      and outbox.available_at <= p_now
      and outbox.attempt_count < 6
    order by outbox.available_at, outbox.created_at
    for update skip locked
    limit (greatest(1, least(coalesce(p_batch_size, 10), 50)))
  ), claimed as (
    update public.dti_notification_outbox as outbox
    set delivery_status = 'processing', claimed_at = p_now,
        attempt_count = outbox.attempt_count + 1, uncertain_at = null
    from candidates
    where outbox.id = candidates.id
    returning outbox.id, outbox.order_id, outbox.source_event_id,
      outbox.notification_key, outbox.attempt_count
  )
  select claimed.id, claimed.order_id, claimed.source_event_id,
    claimed.notification_key, claimed.attempt_count
  from claimed;
end;
$$;

revoke all on function dti_private.claim_dti_customer_notifications(integer, timestamptz)
  from public, anon, authenticated;
grant execute on function dti_private.claim_dti_customer_notifications(integer, timestamptz)
  to service_role;

comment on column public.dti_notification_outbox.send_suppressed_at is
  'Permanent send exclusion independent of delivery_status; set only with an append-only suppression audit event.';
comment on table dti_private.dti_notification_suppressions is
  'Append-only suppression and metadata-amendment history. There is intentionally no unsuppress action; claim RPC excludes any outbox row with send_suppressed_at set.';
