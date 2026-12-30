-- Local QA rollback for the isolated universal Commerce order schema.
-- Refuses to remove any order or line. No CASCADE is used.
-- Run commerce-artwork-ownership-v1.sql first; this script never drops dependent artwork tables.
begin;

do $$
declare
  v_has_data boolean;
begin
  if to_regclass('public.commerce_order_lines') is not null then
    execute 'select exists (select 1 from public.commerce_order_lines)' into v_has_data;
    if v_has_data then raise exception 'rollback_refused_commerce_order_lines_not_empty'; end if;
  end if;
  if to_regclass('public.commerce_orders') is not null then
    execute 'select exists (select 1 from public.commerce_orders)' into v_has_data;
    if v_has_data then raise exception 'rollback_refused_commerce_orders_not_empty'; end if;
  end if;
end;
$$;

drop function if exists public.commerce_create_order(jsonb, jsonb);
drop table if exists public.commerce_order_lines;
drop table if exists public.commerce_orders;

commit;
