-- Run only against a disposable local Supabase/Postgres database after applying
-- 20270102130000_commerce_club_ledger_v1.sql. All data is synthetic and rolled back.
-- psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/commerce-club-ledger.integration.sql
begin;

do $$
declare
  v_customer_id constant uuid := '10000000-0000-4000-8000-000000000001';
  v_other_customer_id constant uuid := '10000000-0000-4000-8000-000000000002';
  v_earned_entry_id uuid;
  v_created jsonb;
  v_replay jsonb;
  v_rejected boolean;
  v_message text;
begin
  if not exists (
    select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relname = 'commerce_club_ledger_entries' and c.relrowsecurity
  ) then
    raise exception 'commerce_club_ledger_rls_not_enabled';
  end if;
  if has_table_privilege('anon', 'public.commerce_club_ledger_entries', 'select')
    or has_table_privilege('authenticated', 'public.commerce_club_ledger_entries', 'select')
    or has_table_privilege('service_role', 'public.commerce_club_ledger_entries', 'select') then
    raise exception 'commerce_club_ledger_direct_table_access_not_revoked';
  end if;
  if has_function_privilege('anon', 'public.commerce_club_append_ledger_entry(uuid,text,text,bigint,text,uuid)', 'execute')
    or has_function_privilege('authenticated', 'public.commerce_club_append_ledger_entry(uuid,text,text,bigint,text,uuid)', 'execute')
    or not has_function_privilege('service_role', 'public.commerce_club_append_ledger_entry(uuid,text,text,bigint,text,uuid)', 'execute') then
    raise exception 'commerce_club_ledger_rpc_grants_invalid';
  end if;

  perform set_config('request.jwt.claim.role', 'service_role', true);

  v_created := public.commerce_club_append_ledger_entry(
    v_customer_id, '10000000-0000-4000-8000-000000000010', 'earn', 100, null, null
  );
  v_earned_entry_id := (v_created->>'entryId')::uuid;
  if v_created->>'eventKind' <> 'earn' or (v_created->>'balancePoints')::bigint <> 100
    or v_created->>'idempotentReplay' <> 'false' then
    raise exception 'commerce_club_ledger_earn_response_invalid';
  end if;

  v_replay := public.commerce_club_append_ledger_entry(
    v_customer_id, '10000000-0000-4000-8000-000000000010', 'earn', 100, null, null
  );
  if v_replay->>'entryId' <> v_earned_entry_id::text or v_replay->>'idempotentReplay' <> 'true'
    or (select count(*) from public.commerce_club_ledger_entries where customer_id = v_customer_id) <> 1 then
    raise exception 'commerce_club_ledger_idempotent_replay_created_duplicate';
  end if;

  v_rejected := false;
  begin
    perform public.commerce_club_append_ledger_entry(
      v_customer_id, '10000000-0000-4000-8000-000000000010', 'earn', 90, null, null
    );
  exception when sqlstate 'P0001' then
    get stacked diagnostics v_message = message_text;
    if v_message = 'idempotency_conflict' then v_rejected := true; else raise; end if;
  end;
  if not v_rejected then raise exception 'commerce_club_ledger_changed_idempotency_payload_accepted'; end if;

  v_created := public.commerce_club_append_ledger_entry(
    v_customer_id, '10000000-0000-4000-8000-000000000011', 'redeem', 40, null, null
  );
  if (v_created->>'balancePoints')::bigint <> 60 then raise exception 'commerce_club_ledger_balance_after_redeem_invalid'; end if;

  v_rejected := false;
  begin
    perform public.commerce_club_append_ledger_entry(
      v_customer_id, '10000000-0000-4000-8000-000000000012', 'redeem', 61, null, null
    );
  exception when sqlstate 'P0001' then
    get stacked diagnostics v_message = message_text;
    if v_message = 'insufficient_points_or_unsafe_balance' then v_rejected := true; else raise; end if;
  end;
  if not v_rejected then raise exception 'commerce_club_ledger_overspend_accepted'; end if;

  v_rejected := false;
  begin
    perform public.commerce_club_append_ledger_entry(
      v_customer_id, '10000000-0000-4000-8000-000000000013', 'reversal', null, null, v_earned_entry_id
    );
  exception when sqlstate 'P0001' then
    get stacked diagnostics v_message = message_text;
    if v_message = 'insufficient_points_or_unsafe_balance' then v_rejected := true; else raise; end if;
  end;
  if not v_rejected then raise exception 'commerce_club_ledger_reversal_created_negative_balance'; end if;

  v_created := public.commerce_club_append_ledger_entry(
    v_customer_id, '10000000-0000-4000-8000-000000000014', 'reversal', null, null,
    (select id from public.commerce_club_ledger_entries where customer_id = v_customer_id and event_kind = 'redeem')
  );
  if (v_created->>'balancePoints')::bigint <> 100 then raise exception 'commerce_club_ledger_reversal_balance_invalid'; end if;
  v_replay := public.commerce_club_append_ledger_entry(
    v_customer_id, '10000000-0000-4000-8000-000000000014', 'reversal', null, null,
    (select reverses_entry_id from public.commerce_club_ledger_entries where id = (v_created->>'entryId')::uuid)
  );
  if v_replay->>'idempotentReplay' <> 'true' then raise exception 'commerce_club_ledger_reversal_replay_not_idempotent'; end if;

  v_rejected := false;
  begin
    perform public.commerce_club_append_ledger_entry(
      v_customer_id, '10000000-0000-4000-8000-000000000015', 'reversal', null, null,
      (select id from public.commerce_club_ledger_entries where customer_id = v_customer_id and event_kind = 'redeem')
    );
  exception when sqlstate 'P0001' then
    get stacked diagnostics v_message = message_text;
    if v_message = 'club_ledger_target_already_reversed' then v_rejected := true; else raise; end if;
  end;
  if not v_rejected then raise exception 'commerce_club_ledger_second_reversal_accepted'; end if;

  v_rejected := false;
  begin
    perform public.commerce_club_append_ledger_entry(
      v_other_customer_id, '10000000-0000-4000-8000-000000000016', 'reversal', null, null, v_earned_entry_id
    );
  exception when sqlstate '22023' then
    get stacked diagnostics v_message = message_text;
    if v_message = 'club_ledger_target_not_reversible' then v_rejected := true; else raise; end if;
  end;
  if not v_rejected then raise exception 'commerce_club_ledger_cross_customer_reversal_accepted'; end if;

  v_rejected := false;
  begin
    perform public.commerce_club_append_ledger_entry(
      v_customer_id, '10000000-0000-4000-8000-000000000017', null, null, null, null
    );
  exception when sqlstate '22023' then
    get stacked diagnostics v_message = message_text;
    if v_message = 'invalid_club_ledger_command' then v_rejected := true; else raise; end if;
  end;
  if not v_rejected then raise exception 'commerce_club_ledger_null_event_kind_accepted'; end if;

  perform set_config('request.jwt.claim.role', 'authenticated', true);
  v_rejected := false;
  begin
    perform public.commerce_club_append_ledger_entry(
      v_customer_id, '10000000-0000-4000-8000-000000000018', 'earn', 1, null, null
    );
  exception when insufficient_privilege then v_rejected := true;
  end;
  if not v_rejected then raise exception 'commerce_club_ledger_rpc_accepted_authenticated_role'; end if;
end;
$$;

rollback;

