\set ON_ERROR_STOP on

-- Standalone, synthetic-only integration harness for PostgreSQL 17.
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;

create schema auth;
create table auth.users (id uuid primary key);
create schema dti_private;

create table public.dti_staff_permissions (
  user_id uuid not null references auth.users(id),
  permission text not null,
  primary key (user_id, permission)
);

create table public.dti_notification_outbox (
  id uuid primary key,
  order_id uuid not null,
  source_event_id uuid not null unique,
  notification_key text not null,
  delivery_status text not null check (delivery_status in ('pending', 'processing', 'sent', 'retry', 'failed', 'uncertain')),
  attempt_count integer not null default 0 check (attempt_count >= 0),
  available_at timestamptz not null default now(),
  claimed_at timestamptz,
  sent_at timestamptz,
  uncertain_at timestamptz,
  last_error_code text,
  created_at timestamptz not null default now(),
  check ((delivery_status = 'sent') = (sent_at is not null))
);

alter table public.dti_notification_outbox enable row level security;
create policy dti_notification_outbox_service_only on public.dti_notification_outbox
  for all to service_role using (true) with check (true);
revoke all on public.dti_notification_outbox from public, anon, authenticated;
grant select, insert, update, delete on public.dti_notification_outbox to service_role;

insert into auth.users(id) values
  ('30000000-0000-4000-8000-000000000001'),
  ('30000000-0000-4000-8000-000000000002');
insert into public.dti_staff_permissions(user_id, permission)
values ('30000000-0000-4000-8000-000000000001', 'manage_notifications');

\ir ../../supabase/migrations/20261205103804_dti_notification_suppression.sql

create function public.dti_claim_customer_notifications(p_batch_size integer default 10)
returns table (id uuid, order_id uuid, source_event_id uuid, notification_key text, attempt_count integer)
language sql security invoker set search_path = ''
as $$
  select c.id, c.order_id, c.source_event_id, c.notification_key, c.attempt_count
  from dti_private.claim_dti_customer_notifications(p_batch_size, pg_catalog.now()) c;
$$;
revoke all on function public.dti_claim_customer_notifications(integer) from public, anon, authenticated;
grant execute on function public.dti_claim_customer_notifications(integer) to service_role;

insert into public.dti_notification_outbox(
  id, order_id, source_event_id, notification_key, delivery_status, attempt_count, available_at, created_at
) values
  ('00000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'order_received', 'pending', 0, now() - interval '1 minute', now() - interval '4 minutes'),
  ('00000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000002', 'payment_confirmed', 'pending', 0, now() - interval '1 minute', now() - interval '3 minutes'),
  ('00000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000005', '20000000-0000-4000-8000-000000000005', 'payment_failed', 'pending', 0, now() - interval '1 minute', now() - interval '2 minutes');

do $$
declare
  v_result jsonb;
  v_claimed_count integer;
  v_claimed_id uuid;
  v_replay jsonb;
begin
  if has_table_privilege('anon', 'dti_private.dti_notification_suppressions', 'select')
    or has_table_privilege('authenticated', 'dti_private.dti_notification_suppressions', 'select')
    or has_table_privilege('anon', 'dti_private.dti_notification_suppressions', 'insert')
    or has_table_privilege('authenticated', 'dti_private.dti_notification_suppressions', 'insert') then
    raise exception 'anonymous or authenticated role has suppression table access';
  end if;
  if has_function_privilege('anon', 'public.dti_suppress_customer_notification(uuid,uuid,text,text,text)', 'execute')
    or has_function_privilege('authenticated', 'public.dti_suppress_customer_notification(uuid,uuid,text,text,text)', 'execute')
    or has_function_privilege('anon', 'public.dti_amend_customer_notification_suppression(uuid,uuid,text,text,text)', 'execute')
    or has_function_privilege('authenticated', 'public.dti_amend_customer_notification_suppression(uuid,uuid,text,text,text)', 'execute') then
    raise exception 'anonymous or authenticated role can manage suppressions';
  end if;
  if not has_function_privilege('service_role', 'public.dti_suppress_customer_notification(uuid,uuid,text,text,text)', 'execute')
    or not has_function_privilege('service_role', 'public.dti_amend_customer_notification_suppression(uuid,uuid,text,text,text)', 'execute') then
    raise exception 'service role cannot reach restricted suppression RPCs';
  end if;

  begin
    perform public.dti_suppress_customer_notification(
      '00000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000002',
      'synthetic_test_fixture', 'pg17-fixture', 'pg17-unauthorized-operation-0001'
    );
    raise exception 'actor without manage_notifications was allowed to suppress';
  exception when insufficient_privilege then
    null;
  end;

  execute 'set role service_role';
  select public.dti_suppress_customer_notification(
    '00000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001',
    'synthetic_test_fixture', 'pg17-fixture', 'pg17-suppress-operation-0000001'
  ) into v_result;
  if v_result->>'replayed' <> 'false' then raise exception 'initial suppression was not recorded'; end if;
  select public.dti_suppress_customer_notification(
    '00000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001',
    'synthetic_test_fixture', 'pg17-fixture', 'pg17-suppress-operation-0000001'
  ) into v_replay;
  if v_replay->>'replayed' <> 'true' then raise exception 'suppression replay was not idempotent'; end if;
  select public.dti_amend_customer_notification_suppression(
    '00000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001',
    'synthetic_fixture_evidence_updated', 'pg17-fixture-amendment', 'pg17-amend-operation-00000001'
  ) into v_result;
  if v_result->>'replayed' <> 'false' then raise exception 'metadata amendment was not recorded'; end if;
  select public.dti_amend_customer_notification_suppression(
    '00000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001',
    'synthetic_fixture_evidence_updated', 'pg17-fixture-amendment', 'pg17-amend-operation-00000001'
  ) into v_replay;
  if v_replay->>'replayed' <> 'true' then raise exception 'amendment replay was not idempotent'; end if;
  execute 'reset role';

  if (select count(*) from dti_private.dti_notification_suppressions where outbox_id = '00000000-0000-4000-8000-000000000001') <> 2 then
    raise exception 'suppression and amendment audit trail must have two append-only events';
  end if;
  if not exists (
    select 1 from public.dti_notification_outbox
    where id = '00000000-0000-4000-8000-000000000001'
      and delivery_status = 'pending' and sent_at is null and attempt_count = 0
      and send_suppressed_at is not null
  ) then raise exception 'suppression changed historical delivery state'; end if;

  begin
    update dti_private.dti_notification_suppressions
    set evidence_reference = 'unlogged-change'
    where outbox_id = '00000000-0000-4000-8000-000000000001' and action = 'suppressed';
    raise exception 'append-only suppression history allowed update';
  exception when sqlstate '55000' then null;
  end;
  begin
    update public.dti_notification_outbox set send_suppressed_at = null
    where id = '00000000-0000-4000-8000-000000000001';
    raise exception 'suppression was reactivated';
  exception when sqlstate '55000' then null;
  end;

  select count(*), (array_agg(id))[1] into v_claimed_count, v_claimed_id
  from dti_private.claim_dti_customer_notifications(1, pg_catalog.clock_timestamp());
  if v_claimed_count <> 1 or v_claimed_id <> '00000000-0000-4000-8000-000000000002' then
    raise exception 'claim must skip suppressed row and claim the normal pending row';
  end if;

  update public.dti_notification_outbox
  set delivery_status = 'retry', claimed_at = null, available_at = now() - interval '1 hour'
  where id = '00000000-0000-4000-8000-000000000002';
  select count(*), (array_agg(id))[1] into v_claimed_count, v_claimed_id
  from dti_private.claim_dti_customer_notifications(1, pg_catalog.clock_timestamp());
  if v_claimed_count <> 1 or v_claimed_id <> '00000000-0000-4000-8000-000000000002'
    or not exists (
      select 1 from public.dti_notification_outbox
      where id = v_claimed_id and delivery_status = 'processing' and attempt_count = 2
    ) then
    raise exception 'normal retry must be reclaimable with incremented attempt count (count %, id %, current status %, attempts %)',
      v_claimed_count, v_claimed_id,
      (select delivery_status from public.dti_notification_outbox where id = '00000000-0000-4000-8000-000000000002'),
      (select attempt_count from public.dti_notification_outbox where id = '00000000-0000-4000-8000-000000000002');
  end if;
  update public.dti_notification_outbox
  set delivery_status = 'failed', claimed_at = null
  where id = '00000000-0000-4000-8000-000000000002';

  execute 'set role service_role';
  perform public.dti_suppress_customer_notification(
    '00000000-0000-4000-8000-000000000005', '30000000-0000-4000-8000-000000000001',
    'synthetic_test_fixture', 'pg17-fixture-retry', 'pg17-suppress-retry-0000001'
  );
  execute 'reset role';
  update public.dti_notification_outbox
  set delivery_status = 'retry', available_at = now() - interval '1 minute'
  where id = '00000000-0000-4000-8000-000000000005';
  select count(*) into v_claimed_count
  from dti_private.claim_dti_customer_notifications(10, pg_catalog.clock_timestamp());
  if v_claimed_count <> 0 then raise exception 'suppressed retry must not be claimable'; end if;
  if not exists (
    select 1 from public.dti_notification_outbox
    where id = '00000000-0000-4000-8000-000000000005'
      and delivery_status = 'retry' and sent_at is null and send_suppressed_at is not null
  ) then raise exception 'suppressed retry state was modified'; end if;
end;
$$;

-- Two distinct due notices are used by the companion Node test to run
-- simultaneous claims in separate PostgreSQL 17 sessions.
insert into public.dti_notification_outbox(
  id, order_id, source_event_id, notification_key, delivery_status, attempt_count, available_at, created_at
) values
  ('00000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000003', 'order_received', 'pending', 0, now() - interval '1 minute', now()),
  ('00000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000004', '20000000-0000-4000-8000-000000000004', 'payment_confirmed', 'pending', 0, now() - interval '1 minute', now());
