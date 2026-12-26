-- RIDAOS Web QA schema applied only to the isolated Free project
-- `hwkkuhsbizcqsakxahyk` through its authenticated SQL Editor. The additive
-- migration `20261222_web_qa_cms_permissions_and_fk_indexes.sql` was applied
-- there on 2026-12-26; its local rollback restores the prior editor policies.
-- Does not replace DTI order/payment tables or the existing business system.
-- Prices, stock, payment state, fulfilment and invoices remain authoritative in
-- their existing systems. Customer order links are written by trusted server
-- code only and expose no DTI contact or artwork data.

create or replace function public.ridaos_web_has_staff_role(required_role text)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(
    ((auth.jwt() -> 'app_metadata' -> 'ridaos_web_roles') ? required_role),
    false
  );
$$;

revoke all on function public.ridaos_web_has_staff_role(text) from public, anon;
grant execute on function public.ridaos_web_has_staff_role(text) to authenticated;

create table public.web_customer_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) <= 120),
  locale text not null default 'es-ES' check (char_length(locale) <= 16),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.web_content_documents (
  id uuid primary key default gen_random_uuid(),
  source_path text not null unique check (char_length(source_path) between 1 and 240),
  document_type text not null check (document_type in ('section', 'data', 'config', 'page', 'admin', 'commerce', 'motion')),
  payload jsonb not null check (jsonb_typeof(payload) in ('object', 'array')),
  status text not null default 'draft' check (status in ('draft', 'published')),
  revision integer not null default 1 check (revision > 0),
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz,
  check ((status = 'published') = (published_at is not null))
);

create table public.web_content_revisions (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.web_content_documents(id) on delete cascade,
  revision integer not null check (revision > 0),
  payload jsonb not null check (jsonb_typeof(payload) in ('object', 'array')),
  status text not null check (status in ('draft', 'published')),
  changed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (document_id, revision)
);

-- Editorial presentation only; never stores price, inventory or payment terms.
create table public.web_catalog_entries (
  product_key text primary key check (char_length(product_key) between 1 and 120),
  title text not null check (char_length(title) between 1 and 180),
  summary text not null default '' check (char_length(summary) <= 1200),
  media_ref text check (media_ref is null or char_length(media_ref) <= 500),
  display_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published', 'hidden')),
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- Minimal pointer to an order already owned by its source system. The mapping
-- contains no order status, total, customer contact or file/storage details.
create table public.web_customer_order_links (
  id uuid primary key default gen_random_uuid(),
  customer_user_id uuid not null references auth.users(id) on delete cascade,
  source_system text not null check (source_system = 'dti'),
  source_order_ref text not null check (char_length(source_order_ref) between 8 and 180),
  linked_at timestamptz not null default now(),
  unique (source_system, source_order_ref),
  unique (customer_user_id, source_system, source_order_ref)
);

-- Index foreign-key columns used for joins and cascades; PostgreSQL does not
-- create these automatically. Keep customer ownership index from the table's
-- primary/query design and index staff/revision references explicitly.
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

create or replace function public.ridaos_web_content_set_audit_fields()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.revision := 1;
  else
    new.revision := old.revision + 1;
  end if;

  new.updated_by := auth.uid();
  new.updated_at := now();
  if new.status = 'published' then
    new.published_at := coalesce(new.published_at, now());
  else
    new.published_at := null;
  end if;
  return new;
end;
$$;

create or replace function public.ridaos_web_content_append_revision()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  insert into public.web_content_revisions (document_id, revision, payload, status, changed_by)
  values (new.id, new.revision, new.payload, new.status, auth.uid());
  return null;
end;
$$;

revoke all on function public.ridaos_web_content_set_audit_fields() from public, anon;
revoke all on function public.ridaos_web_content_append_revision() from public, anon;
grant execute on function public.ridaos_web_content_set_audit_fields() to authenticated, service_role;
grant execute on function public.ridaos_web_content_append_revision() to authenticated, service_role;

create trigger web_content_set_audit_fields
  before insert or update on public.web_content_documents
  for each row execute function public.ridaos_web_content_set_audit_fields();
create trigger web_content_append_revision
  after insert or update on public.web_content_documents
  for each row execute function public.ridaos_web_content_append_revision();

alter table public.web_customer_profiles enable row level security;
alter table public.web_content_documents enable row level security;
alter table public.web_content_revisions enable row level security;
alter table public.web_catalog_entries enable row level security;
alter table public.web_customer_order_links enable row level security;

revoke all on table public.web_customer_profiles from anon, authenticated;
revoke all on table public.web_content_documents from anon, authenticated;
revoke all on table public.web_content_revisions from anon, authenticated;
revoke all on table public.web_catalog_entries from anon, authenticated;
revoke all on table public.web_customer_order_links from anon, authenticated;

grant select, insert, update on table public.web_customer_profiles to authenticated;
grant select, insert, update, delete on table public.web_content_documents to authenticated;
grant select, insert on table public.web_content_revisions to authenticated;
grant select, insert, update, delete on table public.web_catalog_entries to authenticated;
grant select on table public.web_customer_order_links to authenticated;
grant select on table public.web_content_documents, public.web_catalog_entries to anon;
grant all on table public.web_customer_profiles, public.web_content_documents,
  public.web_content_revisions, public.web_catalog_entries,
  public.web_customer_order_links to service_role;

create policy web_customer_profile_read_own
  on public.web_customer_profiles for select to authenticated
  using ((select auth.uid()) = user_id);
create policy web_customer_profile_insert_own
  on public.web_customer_profiles for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy web_customer_profile_update_own
  on public.web_customer_profiles for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy web_content_read_published
  on public.web_content_documents for select to anon
  using (status = 'published');
create policy web_content_authenticated_read
  on public.web_content_documents for select to authenticated
  using (
    status = 'published'
    or public.ridaos_web_has_staff_role('content_editor')
    or public.ridaos_web_has_staff_role('admin')
  );
create policy web_content_staff_insert_drafts
  on public.web_content_documents for insert to authenticated
  with check (
    updated_by = (select auth.uid())
    and (
      (status = 'draft' and public.ridaos_web_has_staff_role('content_editor'))
      or public.ridaos_web_has_staff_role('admin')
    )
  );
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
create policy web_content_admin_delete
  on public.web_content_documents for delete to authenticated
  using (public.ridaos_web_has_staff_role('admin'));

create policy web_content_revisions_staff_read
  on public.web_content_revisions for select to authenticated
  using (public.ridaos_web_has_staff_role('content_editor') or public.ridaos_web_has_staff_role('admin'));
create policy web_content_revisions_staff_insert
  on public.web_content_revisions for insert to authenticated
  with check (
    changed_by = (select auth.uid())
    and (public.ridaos_web_has_staff_role('content_editor') or public.ridaos_web_has_staff_role('admin'))
  );

create policy web_catalog_read_published
  on public.web_catalog_entries for select to anon
  using (status = 'published');
create policy web_catalog_authenticated_read
  on public.web_catalog_entries for select to authenticated
  using (
    status = 'published'
    or public.ridaos_web_has_staff_role('content_editor')
    or public.ridaos_web_has_staff_role('admin')
  );
create policy web_catalog_staff_insert_drafts
  on public.web_catalog_entries for insert to authenticated
  with check (
    updated_by = (select auth.uid())
    and (
      (status = 'draft' and public.ridaos_web_has_staff_role('content_editor'))
      or public.ridaos_web_has_staff_role('admin')
    )
  );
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
create policy web_catalog_admin_delete
  on public.web_catalog_entries for delete to authenticated
  using (public.ridaos_web_has_staff_role('admin'));

create policy web_customer_order_links_read_own
  on public.web_customer_order_links for select to authenticated
  using ((select auth.uid()) = customer_user_id);

-- Supabase created this SECURITY DEFINER event-trigger function because the
-- project default enables RLS automatically. It is not a Data API RPC. Keep
-- the event trigger installed but remove caller EXECUTE on its public RPC.
revoke all on function public.rls_auto_enable() from public, anon, authenticated;

comment on table public.web_customer_profiles is 'QA customer profile keyed to Supabase Auth; deliberately stores minimal display data.';
comment on table public.web_content_documents is 'Shared CMS documents. Only published documents are public; editor role is sourced from trusted JWT app_metadata.';
comment on table public.web_content_revisions is 'Append-only content history; no update/delete grant is exposed to clients.';
comment on table public.web_catalog_entries is 'Public editorial catalog metadata only; authoritative prices and availability remain outside this table.';
comment on table public.web_customer_order_links is 'QA-only identity pointer to existing DTI order system; service code owns linking and DTI remains source of truth.';
