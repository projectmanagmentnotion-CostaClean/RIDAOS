-- Apply only to the separate Ridaos Web QA project.
-- The current QA policies were read back and already match the local schema.
-- Add only the five missing foreign-key indexes; do not touch DTI or Production.
begin;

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
