-- Preserve accepted-or-unknown notifications for manual reconciliation.
-- This migration does not enable the transport, send mail, or access QA.

alter table public.dti_notification_outbox
  drop constraint if exists dti_notification_outbox_delivery_status_check;

alter table public.dti_notification_outbox
  add constraint dti_notification_outbox_delivery_status_check
    check (delivery_status in ('pending', 'processing', 'sent', 'retry', 'failed', 'uncertain')),
  add column if not exists uncertain_at timestamptz,
  add constraint dti_notification_outbox_uncertain_at_check
    check ((delivery_status = 'uncertain') = (uncertain_at is not null));

create index if not exists dti_notification_outbox_attention_idx
  on public.dti_notification_outbox(created_at, uncertain_at)
  where delivery_status in ('uncertain', 'failed');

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
  -- The provider may have accepted the send before the worker died. Never
  -- reclaim an expired lease for automatic sending; surface it for review.
  update public.dti_notification_outbox as outbox
  set delivery_status = 'uncertain', uncertain_at = p_now, claimed_at = null,
      last_error_code = 'worker_lease_expired'
  where outbox.delivery_status = 'processing'
    and outbox.claimed_at < p_now - interval '10 minutes';

  return query
  with candidates as (
    select outbox.id
    from public.dti_notification_outbox as outbox
    where outbox.delivery_status in ('pending', 'retry')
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

create or replace function dti_private.mark_dti_customer_notification_uncertain(
  p_outbox_id uuid,
  p_safe_error_code text,
  p_now timestamptz default now()
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_updated integer;
begin
  if p_safe_error_code is null or p_safe_error_code !~ '^[a-z0-9_.-]{1,80}$' then
    raise exception 'invalid safe notification error code';
  end if;

  update public.dti_notification_outbox as outbox
  set delivery_status = 'uncertain', uncertain_at = p_now, claimed_at = null,
      last_error_code = p_safe_error_code
  where outbox.id = p_outbox_id and outbox.delivery_status = 'processing';
  get diagnostics v_updated = row_count;
  if v_updated = 1 then return true; end if;

  -- Idempotent success for repeated handling of an already uncertain item.
  return exists (
    select 1 from public.dti_notification_outbox as outbox
    where outbox.id = p_outbox_id and outbox.delivery_status = 'uncertain'
  );
end;
$$;

revoke all on function dti_private.claim_dti_customer_notifications(integer, timestamptz)
  from public, anon, authenticated;
grant execute on function dti_private.claim_dti_customer_notifications(integer, timestamptz)
  to service_role;
revoke all on function dti_private.mark_dti_customer_notification_uncertain(uuid, text, timestamptz)
  from public, anon, authenticated;
grant execute on function dti_private.mark_dti_customer_notification_uncertain(uuid, text, timestamptz)
  to service_role;

create or replace function public.dti_mark_customer_notification_uncertain(
  p_outbox_id uuid,
  p_safe_error_code text
)
returns boolean
language sql
security invoker
set search_path = ''
as $$
  select dti_private.mark_dti_customer_notification_uncertain(
    p_outbox_id, p_safe_error_code, pg_catalog.now()
  );
$$;

revoke all on function public.dti_mark_customer_notification_uncertain(uuid, text)
  from public, anon, authenticated;
grant execute on function public.dti_mark_customer_notification_uncertain(uuid, text)
  to service_role;

-- Service-role-only attention queue. Every non-sent row stays visible,
-- including pending work and expired processing leases before a worker claims.
create or replace view public.dti_notification_attention_queue
with (security_invoker = true) as
select id, order_id, source_event_id, notification_key, delivery_status,
  attempt_count, created_at, claimed_at, uncertain_at, last_error_code
from public.dti_notification_outbox
where delivery_status <> 'sent';

revoke all on public.dti_notification_attention_queue from public, anon, authenticated;
grant select on public.dti_notification_attention_queue to service_role;

comment on column public.dti_notification_outbox.uncertain_at is
  'Set when provider acceptance cannot be proven or a worker lease expires; requires reconciliation before manual resolution.';
comment on view public.dti_notification_attention_queue is
  'Service-role-only view of all unsent notifications, including uncertain results, failures, retries, pending work, and processing leases.';
