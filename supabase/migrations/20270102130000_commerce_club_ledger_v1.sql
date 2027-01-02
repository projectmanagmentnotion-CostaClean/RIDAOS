-- Local Commerce V2 candidate only. Do not apply remotely before a dedicated QA review.
-- This schema provides an application-level append-only, server-owned ledger primitive; it defines no rewards,
-- points-to-money conversion, earning policy, expiry, tier, or activation rule.

create table public.commerce_club_ledger_entries (
  id uuid primary key default gen_random_uuid(),
  -- Auth-subject UUID only; deletion/retention linkage awaits an approved privacy rule.
  customer_id uuid not null,
  idempotency_key text not null check (
    idempotency_key = btrim(idempotency_key) and length(idempotency_key) between 1 and 160
  ),
  event_kind text not null check (event_kind in ('earn', 'redeem', 'reversal')),
  delta_points bigint not null check (
    delta_points <> 0 and delta_points between -9007199254740991 and 9007199254740991
  ),
  reference_id text check (
    reference_id is null or (reference_id = btrim(reference_id) and length(reference_id) between 1 and 160)
  ),
  reverses_entry_id uuid,
  created_at timestamptz not null default pg_catalog.now(),
  unique (customer_id, idempotency_key),
  unique (id, customer_id),
  foreign key (reverses_entry_id, customer_id)
    references public.commerce_club_ledger_entries (id, customer_id) on delete restrict,
  check (
    (event_kind = 'earn' and delta_points > 0 and reverses_entry_id is null)
    or (event_kind = 'redeem' and delta_points < 0 and reverses_entry_id is null)
    or (event_kind = 'reversal' and reverses_entry_id is not null)
  )
);

create index commerce_club_ledger_customer_created_idx
  on public.commerce_club_ledger_entries (customer_id, created_at, id);
create unique index commerce_club_ledger_one_reversal_idx
  on public.commerce_club_ledger_entries (reverses_entry_id)
  where reverses_entry_id is not null;

alter table public.commerce_club_ledger_entries enable row level security;
revoke all on public.commerce_club_ledger_entries from public, anon, authenticated, service_role;

create function public.commerce_club_append_ledger_entry(
  p_customer_id uuid,
  p_idempotency_key text,
  p_event_kind text,
  p_points bigint,
  p_reference_id text,
  p_reverses_entry_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_existing public.commerce_club_ledger_entries%rowtype;
  v_target public.commerce_club_ledger_entries%rowtype;
  v_entry public.commerce_club_ledger_entries%rowtype;
  v_delta bigint;
  v_balance numeric;
  v_next_balance numeric;
  v_max_safe_points constant bigint := 9007199254740991;
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception using errcode = '42501', message = 'service_role_required';
  end if;
  if p_customer_id is null
    or p_idempotency_key is null
    or p_idempotency_key <> btrim(p_idempotency_key)
    or length(p_idempotency_key) not between 1 and 160
    or p_event_kind is null
    or p_event_kind not in ('earn', 'redeem', 'reversal')
    or (p_reference_id is not null and (
      p_reference_id <> btrim(p_reference_id) or length(p_reference_id) not between 1 and 160
    )) then
    raise exception using errcode = '22023', message = 'invalid_club_ledger_command';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('commerce-club:' || p_customer_id::text, 0)
  );

  if p_event_kind in ('earn', 'redeem') then
    if p_points is null or p_points <= 0 or p_points > v_max_safe_points or p_reverses_entry_id is not null then
      raise exception using errcode = '22023', message = 'invalid_club_ledger_points';
    end if;
    v_delta := case when p_event_kind = 'earn' then p_points else -p_points end;
  else
    if p_points is not null or p_reverses_entry_id is null then
      raise exception using errcode = '22023', message = 'invalid_club_ledger_reversal';
    end if;
    select * into v_target
      from public.commerce_club_ledger_entries
      where id = p_reverses_entry_id and customer_id = p_customer_id;
    if not found or v_target.event_kind = 'reversal' then
      raise exception using errcode = '22023', message = 'club_ledger_target_not_reversible';
    end if;
    v_delta := -v_target.delta_points;
  end if;

  select * into v_existing
    from public.commerce_club_ledger_entries
    where customer_id = p_customer_id and idempotency_key = p_idempotency_key;
  if found then
    if v_existing.event_kind is distinct from p_event_kind
      or v_existing.delta_points is distinct from v_delta
      or v_existing.reference_id is distinct from p_reference_id
      or v_existing.reverses_entry_id is distinct from p_reverses_entry_id then
      raise exception using errcode = 'P0001', message = 'idempotency_conflict';
    end if;
    select coalesce(sum(delta_points), 0) into v_balance
      from public.commerce_club_ledger_entries where customer_id = p_customer_id;
    return pg_catalog.jsonb_build_object(
      'entryId', v_existing.id,
      'eventKind', v_existing.event_kind,
      'deltaPoints', v_existing.delta_points,
      'balancePoints', v_balance,
      'idempotentReplay', true
    );
  end if;

  if p_event_kind = 'reversal' and exists (
    select 1 from public.commerce_club_ledger_entries
    where reverses_entry_id = p_reverses_entry_id
  ) then
    raise exception using errcode = 'P0001', message = 'club_ledger_target_already_reversed';
  end if;

  select coalesce(sum(delta_points), 0) into v_balance
    from public.commerce_club_ledger_entries where customer_id = p_customer_id;
  v_next_balance := v_balance + v_delta;
  if v_next_balance < 0 or v_next_balance > v_max_safe_points then
    raise exception using errcode = 'P0001', message = 'insufficient_points_or_unsafe_balance';
  end if;

  insert into public.commerce_club_ledger_entries (
    customer_id, idempotency_key, event_kind, delta_points, reference_id, reverses_entry_id
  ) values (
    p_customer_id, p_idempotency_key, p_event_kind, v_delta, p_reference_id, p_reverses_entry_id
  ) returning * into v_entry;

  return pg_catalog.jsonb_build_object(
    'entryId', v_entry.id,
    'eventKind', v_entry.event_kind,
    'deltaPoints', v_entry.delta_points,
    'balancePoints', v_next_balance,
    'idempotentReplay', false
  );
end;
$$;

revoke all on function public.commerce_club_append_ledger_entry(uuid, text, text, bigint, text, uuid)
  from public, anon, authenticated;
grant execute on function public.commerce_club_append_ledger_entry(uuid, text, text, bigint, text, uuid)
  to service_role;

