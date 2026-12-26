-- Reverses only the two UPDATE policies changed by
-- 20261222_web_qa_cms_permissions_and_fk_indexes.sql on Ridaos Web QA.
-- The five named indexes were verified to exist before the migration and are
-- intentionally retained by rollback.
begin;

drop policy if exists web_content_staff_update_drafts
  on public.web_content_documents;
create policy web_content_staff_update_drafts
  on public.web_content_documents for update to authenticated
  using (
    (status = 'draft' and public.ridaos_web_has_staff_role('content_editor'))
    or public.ridaos_web_has_staff_role('admin')
  )
  with check (
    updated_by = (select auth.uid())
    and (
      (status = 'draft' and public.ridaos_web_has_staff_role('content_editor'))
      or public.ridaos_web_has_staff_role('admin')
    )
  );

drop policy if exists web_catalog_staff_update_drafts
  on public.web_catalog_entries;
create policy web_catalog_staff_update_drafts
  on public.web_catalog_entries for update to authenticated
  using (
    (status = 'draft' and public.ridaos_web_has_staff_role('content_editor'))
    or public.ridaos_web_has_staff_role('admin')
  )
  with check (
    updated_by = (select auth.uid())
    and (
      (status = 'draft' and public.ridaos_web_has_staff_role('content_editor'))
      or public.ridaos_web_has_staff_role('admin')
    )
  );

commit;
