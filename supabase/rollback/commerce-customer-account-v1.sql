-- Local QA rollback candidate only. Refuses to remove profile or address rows.
-- Do not run until the migration is applied to an isolated QA database and explicitly approved.
begin;

do $$
declare
  v_has_data boolean;
begin
  if to_regclass('public.commerce_customer_addresses') is not null then
    execute 'select exists (select 1 from public.commerce_customer_addresses)' into v_has_data;
    if v_has_data then raise exception 'rollback_refused_commerce_customer_addresses_not_empty'; end if;
  end if;
  if to_regclass('public.commerce_customer_profiles') is not null then
    execute 'select exists (select 1 from public.commerce_customer_profiles)' into v_has_data;
    if v_has_data then raise exception 'rollback_refused_commerce_customer_profiles_not_empty'; end if;
  end if;
end;
$$;

drop table if exists public.commerce_customer_addresses;
drop table if exists public.commerce_customer_profiles;
drop function if exists public.commerce_customer_account_set_updated_at();

commit;

