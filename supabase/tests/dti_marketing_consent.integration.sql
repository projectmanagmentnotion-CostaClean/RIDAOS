-- QA-only integration test. Run after the marketing migration in a transaction.
-- Uses only .invalid data and rolls every row back. Never invokes email transport.
begin;

create temporary table dti_marketing_qa_context (
  label text primary key,
  order_id uuid not null,
  contact_id uuid
) on commit drop;
grant select on pg_temp.dti_marketing_qa_context to service_role;

do $$
begin
  if not (select relrowsecurity from pg_class where oid = 'dti_private.dti_marketing_contacts'::regclass) then
    raise exception 'contacts_rls_not_enabled';
  end if;
  if not (select relrowsecurity from pg_class where oid = 'dti_private.dti_marketing_consent_events'::regclass) then
    raise exception 'consent_events_rls_not_enabled';
  end if;
  if exists (
    select 1 from pg_policy p
    where p.polrelid in ('dti_private.dti_marketing_contacts'::regclass, 'dti_private.dti_marketing_consent_events'::regclass)
  ) then
    raise exception 'unexpected_marketing_rls_policy';
  end if;
  if has_table_privilege('anon', 'dti_private.dti_marketing_contacts', 'select')
    or has_table_privilege('authenticated', 'dti_private.dti_marketing_contacts', 'select')
    or has_table_privilege('service_role', 'dti_private.dti_marketing_contacts', 'select') then
    raise exception 'unexpected_marketing_table_select_grant';
  end if;
  if has_function_privilege('anon', 'public.dti_record_marketing_consent(uuid,text,text,text)', 'execute')
    or has_function_privilege('authenticated', 'public.dti_record_marketing_consent(uuid,text,text,text)', 'execute')
    or not has_function_privilege('service_role', 'public.dti_record_marketing_consent(uuid,text,text,text)', 'execute') then
    raise exception 'unexpected_consent_rpc_grants';
  end if;
  if has_function_privilege('anon', 'public.dti_unsubscribe_marketing_contact(uuid)', 'execute')
    or has_function_privilege('authenticated', 'public.dti_unsubscribe_marketing_contact(uuid)', 'execute')
    or not has_function_privilege('service_role', 'public.dti_unsubscribe_marketing_contact(uuid)', 'execute') then
    raise exception 'unexpected_unsubscribe_rpc_grants';
  end if;
  if has_function_privilege('anon', 'public.dti_suppress_marketing_contact(uuid,text,text)', 'execute')
    or has_function_privilege('authenticated', 'public.dti_suppress_marketing_contact(uuid,text,text)', 'execute')
    or not has_function_privilege('service_role', 'public.dti_suppress_marketing_contact(uuid,text,text)', 'execute') then
    raise exception 'unexpected_suppression_rpc_grants';
  end if;
end;
$$;

set local role anon;
do $$
begin
  begin
    perform count(*) from dti_private.dti_marketing_contacts;
    raise exception 'anon_unexpectedly_read_marketing_contacts';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;

set local role authenticated;
do $$
begin
  begin
    perform count(*) from dti_private.dti_marketing_consent_events;
    raise exception 'authenticated_unexpectedly_read_marketing_events';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;

set local role service_role;
do $$
begin
  begin
    perform count(*) from dti_private.dti_marketing_contacts;
    raise exception 'service_role_unexpectedly_read_marketing_contacts_directly';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;

with new_order as (
  insert into public.dti_orders (
    idempotency_key, request_hash, guest_access_token_hash, customer_name, customer_email, customer_phone,
    meters, product_total_cents, product_vat_cents, shipping_method, shipping_total_cents,
    shipping_vat_cents, total_cents
  ) values (
    'dti-marketing-qa-' || gen_random_uuid()::text, 'marketing-consent-test', 'synthetic-only',
    'Synthetic DTI QA', 'marketing-integration@example.invalid', '+34900000000',
    1.0, 1500, 260, 'pickup', 0, 0, 1500
  ) returning id
)
insert into pg_temp.dti_marketing_qa_context(label, order_id)
select 'initial_consent', id from new_order;

with new_order as (
  insert into public.dti_orders (
    idempotency_key, request_hash, guest_access_token_hash, customer_name, customer_email, customer_phone,
    meters, product_total_cents, product_vat_cents, shipping_method, shipping_total_cents,
    shipping_vat_cents, total_cents
  ) values (
    'dti-marketing-qa-' || gen_random_uuid()::text, 'marketing-reconsent-test', 'synthetic-only',
    'Synthetic DTI QA', 'marketing-integration@example.invalid', '+34900000000',
    1.0, 1500, 260, 'pickup', 0, 0, 1500
  ) returning id
)
insert into pg_temp.dti_marketing_qa_context(label, order_id)
select 'reconsent', id from new_order;

with new_order as (
  insert into public.dti_orders (
    idempotency_key, request_hash, guest_access_token_hash, customer_name, customer_email, customer_phone,
    meters, product_total_cents, product_vat_cents, shipping_method, shipping_total_cents,
    shipping_vat_cents, total_cents
  ) values (
    'dti-marketing-qa-' || gen_random_uuid()::text, 'marketing-suppression-test', 'synthetic-only',
    'Synthetic DTI QA', 'marketing-integration@example.invalid', '+34900000000',
    1.0, 1500, 260, 'pickup', 0, 0, 1500
  ) returning id
)
insert into pg_temp.dti_marketing_qa_context(label, order_id)
select 'suppressed_reconsent', id from new_order;

set local role service_role;
do $$
declare
  v_order_id uuid;
  v_result jsonb;
begin
  select order_id into v_order_id from pg_temp.dti_marketing_qa_context where label = 'initial_consent';
  v_result := public.dti_record_marketing_consent(v_order_id, 'qa-synthetic-v1', 'Synthetic QA consent; no email.', repeat('a', 64));
  if v_result->>'replayed' is distinct from 'false' or v_result->>'status' is distinct from 'subscribed' then
    raise exception 'initial_consent_result_invalid';
  end if;
  v_result := public.dti_record_marketing_consent(v_order_id, 'qa-synthetic-v1', 'Synthetic QA consent; no email.', repeat('a', 64));
  if v_result->>'replayed' is distinct from 'true' or v_result->>'status' is distinct from 'subscribed' then
    raise exception 'consent_idempotent_replay_invalid';
  end if;
  begin
    perform public.dti_record_marketing_consent(v_order_id, 'qa-synthetic-v2', 'Changed synthetic notice.', repeat('b', 64));
    raise exception 'consent_idempotency_conflict_not_detected';
  exception when unique_violation then
    if sqlerrm <> 'marketing_consent_idempotency_conflict' then raise; end if;
  end;
end;
$$;
reset role;

update pg_temp.dti_marketing_qa_context
set contact_id = (
  select id from dti_private.dti_marketing_contacts
  where email_normalized = 'marketing-integration@example.invalid'
)
where label = 'initial_consent';

set local role service_role;
do $$
declare
  v_contact_id uuid;
  v_first jsonb;
  v_second jsonb;
begin
  select contact_id into v_contact_id from pg_temp.dti_marketing_qa_context where label = 'initial_consent';
  v_first := public.dti_unsubscribe_marketing_contact(v_contact_id);
  v_second := public.dti_unsubscribe_marketing_contact(v_contact_id);
  if v_first->>'changed' <> 'true' or v_second->>'changed' <> 'false' then
    raise exception 'unsubscribe_idempotency_invalid';
  end if;
end;
$$;
reset role;

do $$
begin
  if (select status from dti_private.dti_marketing_contacts where email_normalized = 'marketing-integration@example.invalid') <> 'unsubscribed' then
    raise exception 'unsubscribe_status_not_persisted';
  end if;
end;
$$;

set local role service_role;
do $$
declare
  v_order_id uuid;
  v_result jsonb;
begin
  select order_id into v_order_id from pg_temp.dti_marketing_qa_context where label = 'reconsent';
  v_result := public.dti_record_marketing_consent(v_order_id, 'qa-synthetic-v1', 'Synthetic QA consent; no email.', repeat('a', 64));
  if v_result->>'replayed' is distinct from 'false' or v_result->>'status' is distinct from 'subscribed' then
    raise exception 'fresh_explicit_reconsent_failed';
  end if;
end;
$$;
reset role;

set local role service_role;
do $$
declare
  v_contact_id uuid;
  v_first boolean;
  v_replay boolean;
begin
  select contact_id into v_contact_id from pg_temp.dti_marketing_qa_context where label = 'initial_consent';
  v_first := public.dti_suppress_marketing_contact(v_contact_id, 'manual', 'dti-marketing-qa-suppress-v1');
  v_replay := public.dti_suppress_marketing_contact(v_contact_id, 'manual', 'dti-marketing-qa-suppress-v1');
  if not v_first or v_replay then raise exception 'suppression_idempotency_invalid'; end if;
  begin
    perform public.dti_record_marketing_consent(
      (select order_id from pg_temp.dti_marketing_qa_context where label = 'suppressed_reconsent'),
      'qa-synthetic-v1', 'Synthetic QA consent; no email.', repeat('a', 64)
    );
    raise exception 'suppressed_contact_unexpectedly_resubscribed';
  exception when check_violation then
    if sqlerrm <> 'marketing_address_suppressed' then raise; end if;
  end;
end;
$$;
reset role;

do $$
declare
  v_contact dti_private.dti_marketing_contacts%rowtype;
  v_event_count integer;
begin
  select * into v_contact from dti_private.dti_marketing_contacts
    where email_normalized = 'marketing-integration@example.invalid';
  if v_contact.status <> 'suppressed' or v_contact.suppression_reason <> 'manual' then
    raise exception 'suppression_not_persisted';
  end if;
  select count(*) into v_event_count from dti_private.dti_marketing_consent_events where contact_id = v_contact.id;
  if v_event_count <> 4 then raise exception 'unexpected_consent_event_count'; end if;
end;
$$;

rollback;
