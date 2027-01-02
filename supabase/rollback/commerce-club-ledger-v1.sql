-- Local candidate rollback only. Refuses to remove an existing ledger history.
begin;

do $$
declare
  v_has_data boolean;
begin
  if to_regclass('public.commerce_club_ledger_entries') is not null then
    execute 'select exists (select 1 from public.commerce_club_ledger_entries)' into v_has_data;
    if v_has_data then raise exception 'rollback_refused_commerce_club_ledger_not_empty'; end if;
  end if;
end;
$$;

drop function if exists public.commerce_club_append_ledger_entry(uuid, text, text, bigint, text, uuid);
drop table if exists public.commerce_club_ledger_entries;

commit;

