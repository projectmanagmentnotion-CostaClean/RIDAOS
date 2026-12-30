-- Local QA rollback for the isolated Commerce artwork metadata schema.
-- Refuses to remove rows or any matching private Storage objects. Never removes the bucket.
begin;

do $$
declare
  v_has_data boolean;
begin
  if to_regclass('public.commerce_order_artwork_acceptances') is not null then
    execute 'select exists (select 1 from public.commerce_order_artwork_acceptances)' into v_has_data;
    if v_has_data then raise exception 'rollback_refused_commerce_artwork_acceptances_not_empty'; end if;
  end if;
  if to_regclass('public.commerce_order_artwork_events') is not null then
    execute 'select exists (select 1 from public.commerce_order_artwork_events)' into v_has_data;
    if v_has_data then raise exception 'rollback_refused_commerce_artwork_events_not_empty'; end if;
  end if;
  if to_regclass('public.commerce_order_artwork_versions') is not null then
    execute 'select exists (select 1 from public.commerce_order_artwork_versions)' into v_has_data;
    if v_has_data then raise exception 'rollback_refused_commerce_artwork_versions_not_empty'; end if;
  end if;
  if to_regclass('storage.objects') is not null then
    execute 'select exists (select 1 from storage.objects where bucket_id = ''dti-artwork'' and name like ''commerce/%'')' into v_has_data;
    if v_has_data then raise exception 'rollback_refused_commerce_artwork_storage_objects_exist'; end if;
  end if;
end;
$$;

drop table if exists public.commerce_order_artwork_acceptances;
drop table if exists public.commerce_order_artwork_events;
drop table if exists public.commerce_order_artwork_versions;

commit;
