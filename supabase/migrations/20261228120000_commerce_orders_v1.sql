-- Local candidate only. Do not apply remotely before QA review and explicit migration approval.
-- Creates an unpaid universal order and its immutable line snapshots in one transaction.

create table public.commerce_orders (
  id uuid primary key default gen_random_uuid(),
  idempotency_key uuid not null unique,
  request_hash text not null check (request_hash ~ '^[0-9a-f]{64}$'),
  owner_id uuid references auth.users(id) on delete set null,
  guest_token_hash text check (guest_token_hash is null or guest_token_hash ~ '^[0-9a-f]{64}$'),
  customer_name text not null check (length(customer_name) between 1 and 160),
  customer_email text not null check (length(customer_email) between 3 and 254),
  customer_phone text not null check (length(customer_phone) between 1 and 40),
  billing_snapshot jsonb not null check (jsonb_typeof(billing_snapshot) = 'object'),
  shipping_method text not null check (shipping_method in ('pickup', 'standard')),
  shipping_address_snapshot jsonb,
  currency_code text not null default 'EUR' check (currency_code = 'EUR'),
  product_subtotal_cents integer not null check (product_subtotal_cents > 0),
  shipping_cents integer not null check (shipping_cents in (0, 500)),
  total_cents integer not null check (total_cents = product_subtotal_cents + shipping_cents),
  legal_terms_version text not null check (length(legal_terms_version) between 1 and 80),
  privacy_notice_version text not null check (length(privacy_notice_version) between 1 and 80),
  legal_accepted_at timestamptz not null,
  status text not null default 'awaiting_artwork' check (status in ('awaiting_artwork', 'awaiting_review', 'awaiting_payment', 'paid', 'in_production', 'completed', 'cancelled')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'processing', 'paid', 'failed', 'refunded')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- The RPC creates exactly one access path; after an account deletion, both can be null to revoke access safely.
  constraint commerce_orders_at_most_one_access_check check (owner_id is null or guest_token_hash is null),
  constraint commerce_orders_shipping_total_check check (
    (shipping_method = 'pickup' and shipping_cents = 0)
    or (shipping_method = 'standard' and shipping_cents = 500)
  ),
  constraint commerce_orders_delivery_snapshot_check check (
    (shipping_method = 'pickup' and shipping_address_snapshot is null)
    or (shipping_method = 'standard' and jsonb_typeof(shipping_address_snapshot) = 'object')
  )
);

create table public.commerce_order_lines (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.commerce_orders(id) on delete cascade,
  line_key text not null check (length(line_key) between 1 and 120),
  product_id text not null check (product_id in ('dtf-metro', 'pegatina-sin-laminar')),
  configuration_snapshot jsonb not null check (jsonb_typeof(configuration_snapshot) = 'object'),
  line_quantity integer not null check (line_quantity between 1 and 10000),
  unit_product_total_cents integer not null check (unit_product_total_cents > 0),
  product_total_cents integer not null check (product_total_cents = unit_product_total_cents * line_quantity),
  preparation_working_days integer check (preparation_working_days is null or preparation_working_days > 0),
  status text not null default 'awaiting_artwork' check (status in ('awaiting_artwork', 'awaiting_review', 'awaiting_quote', 'awaiting_payment', 'paid', 'in_production', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  unique (order_id, line_key)
);

create index commerce_orders_owner_created_idx on public.commerce_orders(owner_id, created_at desc);
create index commerce_order_lines_order_created_idx on public.commerce_order_lines(order_id, created_at);

alter table public.commerce_orders enable row level security;
alter table public.commerce_order_lines enable row level security;

revoke all on public.commerce_orders, public.commerce_order_lines from public, anon, authenticated;
grant select, insert, update, delete on public.commerce_orders, public.commerce_order_lines to service_role;

create function public.commerce_create_order(p_order jsonb, p_lines jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_idempotency_key uuid;
  v_owner_id uuid;
  v_guest_token_hash text;
  v_request_hash text;
  v_existing public.commerce_orders%rowtype;
  v_order public.commerce_orders%rowtype;
  v_line jsonb;
  v_lines_total bigint := 0;
  v_line_count integer := 0;
  v_product_subtotal integer;
  v_shipping_cents integer;
  v_total_cents integer;
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception using errcode = '42501', message = 'service_role_required';
  end if;
  if jsonb_typeof(p_order) is distinct from 'object' or jsonb_typeof(p_lines) is distinct from 'array' then
    raise exception using errcode = '22023', message = 'invalid_order_payload';
  end if;
  if jsonb_array_length(p_lines) < 1 or jsonb_array_length(p_lines) > 20 then
    raise exception using errcode = '22023', message = 'invalid_order_payload';
  end if;
  if jsonb_typeof(p_order->'customer') is distinct from 'object'
    or jsonb_typeof(p_order->'billing') is distinct from 'object' then
    raise exception using errcode = '22023', message = 'invalid_order_payload';
  end if;

  v_idempotency_key := (p_order->>'idempotencyKey')::uuid;
  v_owner_id := nullif(p_order->>'ownerId', '')::uuid;
  v_guest_token_hash := nullif(p_order->>'guestTokenHash', '');
  v_request_hash := p_order->>'requestHash';
  v_product_subtotal := (p_order->>'productSubtotalCents')::integer;
  v_shipping_cents := (p_order->>'shippingCents')::integer;
  v_total_cents := (p_order->>'totalCents')::integer;

  if (v_owner_id is null) = (v_guest_token_hash is null)
    or v_request_hash !~ '^[0-9a-f]{64}$'
    or (v_guest_token_hash is not null and v_guest_token_hash !~ '^[0-9a-f]{64}$')
    or p_order->>'shippingMethod' not in ('pickup', 'standard')
    or (p_order->>'shippingMethod' = 'standard' and jsonb_typeof(p_order->'shippingAddress') <> 'object')
    or (p_order->>'shippingMethod' = 'pickup' and p_order->'shippingAddress' <> 'null'::jsonb)
    or v_product_subtotal <= 0 or v_shipping_cents not in (0, 500)
    or v_total_cents <> v_product_subtotal + v_shipping_cents
    or length(coalesce(p_order->>'termsVersion', '')) = 0
    or length(coalesce(p_order->>'privacyNoticeVersion', '')) = 0
    or length(coalesce(p_order->>'legalAcceptedAt', '')) = 0 then
    raise exception using errcode = '22023', message = 'invalid_order_payload';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_idempotency_key::text, 0));
  select * into v_existing from public.commerce_orders where idempotency_key = v_idempotency_key for update;
  if found then
    if v_existing.request_hash <> v_request_hash
      or v_existing.owner_id is distinct from v_owner_id
      or v_existing.guest_token_hash is distinct from v_guest_token_hash then
      raise exception using errcode = 'P0001', message = 'idempotency_conflict';
    end if;
    return jsonb_build_object(
      'orderId', v_existing.id, 'status', v_existing.status, 'totalCents', v_existing.total_cents,
      'currency', v_existing.currency_code, 'idempotentReplay', true
    );
  end if;

  for v_line in select value from jsonb_array_elements(p_lines)
  loop
    if jsonb_typeof(v_line) <> 'object'
      or v_line->>'productId' not in ('dtf-metro', 'pegatina-sin-laminar')
      or jsonb_typeof(v_line->'configuration') <> 'object'
      or coalesce((v_line->>'lineQuantity')::integer, 0) not between 1 and 10000
      or coalesce((v_line->>'unitProductTotalCents')::integer, 0) <= 0
      or coalesce((v_line->>'productTotalCents')::integer, 0)
        <> (v_line->>'unitProductTotalCents')::integer * (v_line->>'lineQuantity')::integer
      or length(coalesce(v_line->>'lineId', '')) not between 1 and 120 then
      raise exception using errcode = '22023', message = 'invalid_order_line';
    end if;
    v_line_count := v_line_count + 1;
    v_lines_total := v_lines_total + (v_line->>'productTotalCents')::integer;
  end loop;
  if v_line_count <> jsonb_array_length(p_lines) or v_lines_total <> v_product_subtotal then
    raise exception using errcode = '22023', message = 'invalid_order_totals';
  end if;

  insert into public.commerce_orders (
    idempotency_key, request_hash, owner_id, guest_token_hash, customer_name, customer_email, customer_phone,
    billing_snapshot, shipping_method, shipping_address_snapshot, product_subtotal_cents, shipping_cents, total_cents,
    legal_terms_version, privacy_notice_version, legal_accepted_at, status, payment_status
  ) values (
    v_idempotency_key, v_request_hash, v_owner_id, v_guest_token_hash,
    p_order->'customer'->>'name', p_order->'customer'->>'email', p_order->'customer'->>'phone',
    p_order->'billing', p_order->>'shippingMethod',
    case when p_order->>'shippingMethod' = 'standard' then p_order->'shippingAddress' else null end,
    v_product_subtotal, v_shipping_cents, v_total_cents,
    p_order->>'termsVersion', p_order->>'privacyNoticeVersion', (p_order->>'legalAcceptedAt')::timestamptz,
    'awaiting_artwork', 'unpaid'
  ) returning * into v_order;

  insert into public.commerce_order_lines (
    order_id, line_key, product_id, configuration_snapshot, line_quantity,
    unit_product_total_cents, product_total_cents, preparation_working_days, status
  )
  select
    v_order.id, line.value->>'lineId', line.value->>'productId', line.value->'configuration', (line.value->>'lineQuantity')::integer,
    (line.value->>'unitProductTotalCents')::integer, (line.value->>'productTotalCents')::integer,
    nullif(line.value->>'preparationWorkingDays', '')::integer, 'awaiting_artwork'
  from jsonb_array_elements(p_lines) as line(value);

  return jsonb_build_object(
    'orderId', v_order.id, 'status', v_order.status, 'totalCents', v_order.total_cents,
    'currency', v_order.currency_code, 'idempotentReplay', false
  );
end;
$$;

revoke all on function public.commerce_create_order(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.commerce_create_order(jsonb, jsonb) to service_role;
