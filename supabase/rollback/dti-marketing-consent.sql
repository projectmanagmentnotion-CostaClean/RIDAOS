-- QA rollback for the isolated DTI marketing consent migration.
-- Refuses to drop any consent/contact data; no CASCADE is used.
begin;

do $$
declare
  v_has_data boolean;
begin
  if to_regclass('dti_private.dti_marketing_consent_events') is not null then
    execute 'select exists (select 1 from dti_private.dti_marketing_consent_events)' into v_has_data;
    if v_has_data then raise exception 'rollback_refused_marketing_events_not_empty'; end if;
  end if;
  if to_regclass('dti_private.dti_marketing_contacts') is not null then
    execute 'select exists (select 1 from dti_private.dti_marketing_contacts)' into v_has_data;
    if v_has_data then raise exception 'rollback_refused_marketing_contacts_not_empty'; end if;
  end if;
end;
$$;

drop function if exists public.dti_record_marketing_consent(uuid, text, text, text);
drop function if exists public.dti_unsubscribe_marketing_contact(uuid);
drop function if exists public.dti_suppress_marketing_contact(uuid, text, text);

drop function if exists dti_private.record_dti_marketing_consent(uuid, text, text, text);
drop function if exists dti_private.unsubscribe_dti_marketing_contact(uuid);
drop function if exists dti_private.suppress_dti_marketing_contact(uuid, text, text);

drop table if exists dti_private.dti_marketing_consent_events;
drop table if exists dti_private.dti_marketing_contacts;

commit;
