-- DTI notification reconciliation.
-- Depends on 20261203090410_dti_notification_uncertain_delivery.
-- Applying this migration is DDL-only: it does not update, claim, or send any
-- outbox rows. The RPC only acts on a single explicitly selected row.

alter table public.dti_staff_permissions
  drop constraint if exists dti_staff_permissions_permission_check;
alter table public.dti_staff_permissions
  add constraint dti_staff_permissions_permission_check check (permission in (
    'review_artwork', 'manage_quotes', 'manage_production', 'manage_payments', 'manage_notifications'
  ));

create table public.dti_notification_reconciliations (
  id uuid primary key default pg_catalog.gen_random_uuid(),
  outbox_id uuid not null references public.dti_notification_outbox(id) on delete restrict,
  actor_user_id uuid not null references auth.users(id) on delete restrict,
  operation_key text not null unique check (operation_key ~ '^[A-Za-z0-9_-]{16,100}$'),
  previous_status text not null check (previous_status in ('uncertain', 'failed')),
  decision text not null check (decision in ('confirmed_sent', 'confirmed_not_sent_retry', 'closed_no_resend')),
  resulting_status text not null check (resulting_status in ('sent', 'retry', 'failed')),
  evidence_source text not null check (evidence_source in ('brevo_log', 'brevo_event', 'support_case', 'none')),
  evidence_digest text check (evidence_digest is null or evidence_digest ~ '^[0-9a-f]{64}$'),
  attempt_count_before integer not null check (attempt_count_before >= 0),
  resolved_at timestamptz not null default now(),
  check (
    (decision = 'closed_no_resend' and evidence_source = 'none' and evidence_digest is null)
    or (decision <> 'closed_no_resend' and evidence_source <> 'none' and evidence_digest is not null)
  )
);

alter table public.dti_notification_reconciliations enable row level security;
revoke all on public.dti_notification_reconciliations from public, anon, authenticated, service_role;
grant select on public.dti_notification_reconciliations to service_role;

create or replace function dti_private.resolve_dti_customer_notification(
  p_outbox_id uuid,
  p_actor_user_id uuid,
  p_expected_status text,
  p_decision text,
  p_evidence_source text,
  p_evidence_digest text,
  p_operation_key text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_outbox public.dti_notification_outbox%rowtype;
  v_previous_status text;
  v_resulting_status text;
  v_existing public.dti_notification_reconciliations%rowtype;
begin
  if not exists (
    select 1 from public.dti_staff_permissions p
    where p.user_id = p_actor_user_id and p.permission = 'manage_notifications'
  ) then raise exception using errcode = '42501', message = 'insufficient_staff_permission'; end if;
  if p_decision is null or p_decision not in ('confirmed_sent', 'confirmed_not_sent_retry', 'closed_no_resend')
    or p_evidence_source is null or p_evidence_source not in ('brevo_log', 'brevo_event', 'support_case', 'none')
    or p_operation_key is null or p_operation_key !~ '^[A-Za-z0-9_-]{16,100}$' then
    raise exception using errcode = '22023', message = 'invalid_resolution';
  end if;
  if p_decision = 'closed_no_resend' then
    if p_evidence_source <> 'none' or p_evidence_digest is not null then
      raise exception using errcode = '22023', message = 'invalid_evidence';
    end if;
  elsif p_evidence_source = 'none' or p_evidence_digest is null or p_evidence_digest !~ '^[0-9a-f]{64}$' then
    raise exception using errcode = '22023', message = 'evidence_required';
  end if;

  select * into v_outbox from public.dti_notification_outbox o
  where o.id = p_outbox_id for update;
  if not found then raise exception using errcode = 'P0002', message = 'notification_not_found'; end if;

  select * into v_existing from public.dti_notification_reconciliations r
  where r.operation_key = p_operation_key;
  if found then
    if v_existing.outbox_id = p_outbox_id and v_existing.actor_user_id = p_actor_user_id
      and v_existing.decision = p_decision and v_existing.previous_status = p_expected_status
      and v_existing.evidence_source = p_evidence_source
      and v_existing.evidence_digest is not distinct from p_evidence_digest then
      return pg_catalog.jsonb_build_object('ok', true, 'replayed', true, 'status', v_existing.resulting_status);
    end if;
    raise exception using errcode = '23505', message = 'idempotency_key_conflict';
  end if;

  if p_expected_status is null or v_outbox.delivery_status not in ('uncertain', 'failed')
    or v_outbox.delivery_status <> p_expected_status then
    raise exception using errcode = '40001', message = 'notification_state_conflict';
  end if;
  if p_decision = 'confirmed_not_sent_retry' and v_outbox.attempt_count >= 6 then
    raise exception using errcode = '22023', message = 'retry_limit_reached';
  end if;

  v_previous_status := v_outbox.delivery_status;
  v_resulting_status := case p_decision
    when 'confirmed_sent' then 'sent'
    when 'confirmed_not_sent_retry' then 'retry'
    else 'failed'
  end;

  update public.dti_notification_outbox o set
    delivery_status = v_resulting_status,
    sent_at = case when v_resulting_status = 'sent' then pg_catalog.now() else null end,
    available_at = case when v_resulting_status = 'retry' then pg_catalog.now() else o.available_at end,
    claimed_at = null,
    uncertain_at = null,
    last_error_code = case when v_resulting_status = 'retry' then 'manual_reconciliation_retry' else o.last_error_code end
  where o.id = p_outbox_id;

  insert into public.dti_notification_reconciliations (
    outbox_id, actor_user_id, operation_key, previous_status, decision, resulting_status,
    evidence_source, evidence_digest, attempt_count_before
  ) values (
    p_outbox_id, p_actor_user_id, p_operation_key, v_previous_status, p_decision, v_resulting_status,
    p_evidence_source, p_evidence_digest, v_outbox.attempt_count
  );

  return pg_catalog.jsonb_build_object('ok', true, 'replayed', false, 'status', v_resulting_status);
end;
$$;

revoke all on function dti_private.resolve_dti_customer_notification(uuid, uuid, text, text, text, text, text)
  from public, anon, authenticated;
grant execute on function dti_private.resolve_dti_customer_notification(uuid, uuid, text, text, text, text, text)
  to service_role;

create or replace function public.dti_resolve_customer_notification(
  p_outbox_id uuid, p_actor_user_id uuid, p_expected_status text, p_decision text,
  p_evidence_source text, p_evidence_digest text, p_operation_key text
)
returns jsonb
language sql
security invoker
set search_path = ''
as $$
  select dti_private.resolve_dti_customer_notification(
    p_outbox_id, p_actor_user_id, p_expected_status, p_decision,
    p_evidence_source, p_evidence_digest, p_operation_key
  );
$$;

revoke all on function public.dti_resolve_customer_notification(uuid, uuid, text, text, text, text, text)
  from public, anon, authenticated;
grant execute on function public.dti_resolve_customer_notification(uuid, uuid, text, text, text, text, text)
  to service_role;

create or replace view public.dti_notification_reconciliation_audit
with (security_invoker = true) as
select id, outbox_id, actor_user_id, previous_status, decision, resulting_status,
  evidence_source, evidence_digest, attempt_count_before, resolved_at
from public.dti_notification_reconciliations;
revoke all on public.dti_notification_reconciliation_audit from public, anon, authenticated;
grant select on public.dti_notification_reconciliation_audit to service_role;

comment on table public.dti_notification_reconciliations is
  'Append-only reconciliation audit. Staff decisions are recorded by the restricted RPC; service_role may read but cannot directly modify or delete audit rows.';
