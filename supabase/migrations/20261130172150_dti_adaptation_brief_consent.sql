-- Stores the customer's adaptation brief and a server-timestamped consent.
-- Existing orders remain valid; new adaptation requests are checked by the RPC.
alter table public.dti_orders
  add column if not exists adaptation_brief text,
  add column if not exists adaptation_consent_at timestamptz,
  add column if not exists adaptation_consent_version text;

alter table public.dti_orders
  drop constraint if exists dti_orders_adaptation_brief_check,
  add constraint dti_orders_adaptation_brief_check
    check (adaptation_brief is null or (adaptation_requested and length(btrim(adaptation_brief)) between 10 and 2000)),
  drop constraint if exists dti_orders_adaptation_consent_check,
  add constraint dti_orders_adaptation_consent_check
    check ((adaptation_consent_at is null) = (adaptation_consent_version is null)
      and (adaptation_consent_at is null or adaptation_requested));

drop function if exists public.dti_create_order(text, text, uuid, text, text, text, text, jsonb, numeric, text, boolean, date);
drop function if exists dti_private.create_dti_order(text, text, uuid, text, text, text, text, jsonb, numeric, text, boolean, date);

create function dti_private.create_dti_order(
  p_idempotency_key text,
  p_request_hash text,
  p_owner_id uuid,
  p_guest_access_token_hash text,
  p_customer_name text,
  p_customer_email text,
  p_customer_phone text,
  p_shipping_address jsonb,
  p_meters numeric,
  p_shipping_method text,
  p_adaptation_requested boolean,
  p_adaptation_brief text,
  p_adaptation_consent boolean,
  p_estimated_dispatch_date date
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.dti_orders%rowtype;
  v_product_total integer;
  v_shipping_total integer;
  v_product_vat integer;
  v_shipping_vat integer;
  v_status text;
  v_prep_days integer;
  v_adaptation_brief text := nullif(btrim(p_adaptation_brief), '');
begin
  if p_meters < 1 or p_meters * 10 <> round(p_meters * 10) then raise exception 'invalid meter quantity'; end if;
  if p_shipping_method not in ('pickup', 'standard') then raise exception 'invalid shipping method'; end if;
  if length(trim(p_customer_name)) not between 2 and 120 then raise exception 'invalid customer name'; end if;
  if (p_shipping_method = 'pickup' and p_shipping_address is not null)
    or (p_shipping_method = 'standard' and (p_shipping_address is null or jsonb_typeof(p_shipping_address) <> 'object')) then
    raise exception 'invalid shipping address';
  end if;
  if (p_owner_id is null) = (p_guest_access_token_hash is null) then raise exception 'exactly one order access method is required'; end if;
  if p_adaptation_requested then
    if v_adaptation_brief is null or length(v_adaptation_brief) not between 10 and 2000 or p_adaptation_consent is distinct from true then
      raise exception 'adaptation brief and consent required';
    end if;
  elsif v_adaptation_brief is not null or p_adaptation_consent is true then
    raise exception 'unexpected adaptation details';
  end if;
  v_product_total := round(p_meters * 1500)::integer;
  v_shipping_total := case when p_shipping_method = 'standard' then 500 else 0 end;
  v_product_vat := round(v_product_total * 2100.0 / 12100)::integer;
  v_shipping_vat := round(v_shipping_total * 2100.0 / 12100)::integer;
  v_prep_days := case when p_meters <= 5 then 2 when p_meters <= 10 then 3 else null end;
  v_status := case when p_meters > 10 then 'awaiting_manual_timeline' else 'awaiting_artwork' end;
  if (p_meters > 10 and p_estimated_dispatch_date is not null) or (p_meters <= 10 and p_estimated_dispatch_date is null) then
    raise exception 'invalid estimated dispatch date';
  end if;
  select * into v_order from public.dti_orders where idempotency_key = p_idempotency_key for update;
  if found then
    if v_order.request_hash <> p_request_hash or v_order.owner_id is distinct from p_owner_id or v_order.guest_access_token_hash is distinct from p_guest_access_token_hash then
      raise exception 'idempotency conflict';
    end if;
    return jsonb_build_object('orderId', v_order.id, 'status', v_order.status, 'totalCents', v_order.total_cents,
      'estimatedDispatchDate', v_order.estimated_dispatch_date, 'confirmedLeadTime', v_order.confirmed_lead_time);
  end if;
  insert into public.dti_orders(
    idempotency_key, request_hash, owner_id, guest_access_token_hash, customer_name, customer_email, customer_phone, shipping_address,
    meters, product_total_cents, product_vat_cents, shipping_method, shipping_total_cents,
    shipping_vat_cents, adaptation_requested, adaptation_brief, adaptation_consent_at, adaptation_consent_version,
    total_cents, status, preparation_working_days, estimated_dispatch_date
  ) values (
    p_idempotency_key, p_request_hash, p_owner_id, p_guest_access_token_hash, p_customer_name, p_customer_email, p_customer_phone, p_shipping_address,
    p_meters, v_product_total, v_product_vat, p_shipping_method, v_shipping_total,
    v_shipping_vat, p_adaptation_requested, v_adaptation_brief,
    case when p_adaptation_requested then now() else null end,
    case when p_adaptation_requested then 'dti-adaptation-brief-v1' else null end,
    v_product_total + v_shipping_total, v_status, v_prep_days, p_estimated_dispatch_date
  ) returning * into v_order;
  insert into public.dti_order_events(order_id, event_type, actor_user_id, actor_kind, idempotency_key, details)
    values (v_order.id, 'order_created', p_owner_id, case when p_owner_id is null then 'system' else 'customer' end,
      'order:' || p_idempotency_key, jsonb_build_object('product_code', 'dti-innuro', 'meters', p_meters, 'useful_width_mm', 550));
  return jsonb_build_object('orderId', v_order.id, 'status', v_order.status, 'totalCents', v_order.total_cents,
    'estimatedDispatchDate', v_order.estimated_dispatch_date, 'confirmedLeadTime', v_order.confirmed_lead_time);
end;
$$;

revoke all on function dti_private.create_dti_order(text, text, uuid, text, text, text, text, jsonb, numeric, text, boolean, text, boolean, date) from public, anon, authenticated;
grant execute on function dti_private.create_dti_order(text, text, uuid, text, text, text, text, jsonb, numeric, text, boolean, text, boolean, date) to service_role;

create function public.dti_create_order(
  p_idempotency_key text, p_request_hash text, p_owner_id uuid, p_guest_access_token_hash text,
  p_customer_name text, p_customer_email text, p_customer_phone text, p_shipping_address jsonb,
  p_meters numeric, p_shipping_method text, p_adaptation_requested boolean,
  p_adaptation_brief text, p_adaptation_consent boolean, p_estimated_dispatch_date date
)
returns jsonb language sql security definer set search_path = ''
as $$ select dti_private.create_dti_order(p_idempotency_key, p_request_hash, p_owner_id, p_guest_access_token_hash,
  p_customer_name, p_customer_email, p_customer_phone, p_shipping_address, p_meters, p_shipping_method,
  p_adaptation_requested, p_adaptation_brief, p_adaptation_consent, p_estimated_dispatch_date) $$;
revoke all on function public.dti_create_order(text, text, uuid, text, text, text, text, jsonb, numeric, text, boolean, text, boolean, date) from public, anon, authenticated;
grant execute on function public.dti_create_order(text, text, uuid, text, text, text, text, jsonb, numeric, text, boolean, text, boolean, date) to service_role;

-- Keep the previous RPC shape during rollout. It still rejects adaptation
-- requests because the new implementation requires a brief and explicit consent.
create function dti_private.create_dti_order(
  p_idempotency_key text, p_request_hash text, p_owner_id uuid, p_guest_access_token_hash text,
  p_customer_name text, p_customer_email text, p_customer_phone text, p_shipping_address jsonb,
  p_meters numeric, p_shipping_method text, p_adaptation_requested boolean, p_estimated_dispatch_date date
)
returns jsonb language sql security definer set search_path = ''
as $$ select dti_private.create_dti_order(p_idempotency_key, p_request_hash, p_owner_id, p_guest_access_token_hash,
  p_customer_name, p_customer_email, p_customer_phone, p_shipping_address, p_meters, p_shipping_method,
  p_adaptation_requested, null::text, false, p_estimated_dispatch_date) $$;
revoke all on function dti_private.create_dti_order(text, text, uuid, text, text, text, text, jsonb, numeric, text, boolean, date) from public, anon, authenticated;
grant execute on function dti_private.create_dti_order(text, text, uuid, text, text, text, text, jsonb, numeric, text, boolean, date) to service_role;

create function public.dti_create_order(
  p_idempotency_key text, p_request_hash text, p_owner_id uuid, p_guest_access_token_hash text,
  p_customer_name text, p_customer_email text, p_customer_phone text, p_shipping_address jsonb,
  p_meters numeric, p_shipping_method text, p_adaptation_requested boolean, p_estimated_dispatch_date date
)
returns jsonb language sql security definer set search_path = ''
as $$ select dti_private.create_dti_order(p_idempotency_key, p_request_hash, p_owner_id, p_guest_access_token_hash,
  p_customer_name, p_customer_email, p_customer_phone, p_shipping_address, p_meters, p_shipping_method,
  p_adaptation_requested, p_estimated_dispatch_date) $$;
revoke all on function public.dti_create_order(text, text, uuid, text, text, text, text, jsonb, numeric, text, boolean, date) from public, anon, authenticated;
grant execute on function public.dti_create_order(text, text, uuid, text, text, text, text, jsonb, numeric, text, boolean, date) to service_role;
