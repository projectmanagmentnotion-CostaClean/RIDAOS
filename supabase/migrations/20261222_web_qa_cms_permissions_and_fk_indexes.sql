-- Apply only to the separate Ridaos Web QA project.
-- Lets editors change a published document only by demoting it to draft;
-- administrators retain their existing ability to publish.
begin;

drop policy if exists web_content_staff_update_drafts on public.web_content_documents;
create policy web_content_staff_update_drafts
  on public.web_content_documents for update to authenticated
  using (
    public.ridaos_web_has_staff_role('content_editor')
    or public.ridaos_web_has_staff_role('admin')
  )
  with check (
    updated_by = (select auth.uid())
    and (
      (status = 'draft' and public.ridaos_web_has_staff_role('content_editor'))
      or public.ridaos_web_has_staff_role('admin')
    )
  );

drop policy if exists web_catalog_staff_update_drafts on public.web_catalog_entries;
create policy web_catalog_staff_update_drafts
  on public.web_catalog_entries for update to authenticated
  using (
    public.ridaos_web_has_staff_role('content_editor')
    or public.ridaos_web_has_staff_role('admin')
  )
  with check (
    updated_by = (select auth.uid())
    and (
      (status = 'draft' and public.ridaos_web_has_staff_role('content_editor'))
      or public.ridaos_web_has_staff_role('admin')
    )
  );

create index if not exists web_content_documents_updated_by_idx
  on public.web_content_documents(updated_by);
create index if not exists web_content_revisions_document_id_idx
  on public.web_content_revisions(document_id);
create index if not exists web_content_revisions_changed_by_idx
  on public.web_content_revisions(changed_by);
create index if not exists web_catalog_entries_updated_by_idx
  on public.web_catalog_entries(updated_by);
create index if not exists web_customer_order_links_customer_user_id_idx
  on public.web_customer_order_links(customer_user_id);

commit;
