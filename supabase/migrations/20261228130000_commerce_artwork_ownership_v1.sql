-- Local candidate only. Uses the existing private DTI bucket without changing bucket visibility.
-- Run only after the universal Commerce order tables are reviewed and applied in an isolated QA project.

do $$
begin
  if not exists (
    select 1 from storage.buckets
    where id = 'dti-artwork' and public = false and file_size_limit >= 20971520
  ) then
    raise exception 'private_dti_artwork_bucket_required';
  end if;
end;
$$;

create table public.commerce_order_artwork_versions (
  id uuid primary key default gen_random_uuid(),
  order_line_id uuid not null references public.commerce_order_lines(id) on delete cascade,
  upload_idempotency_key uuid not null unique,
  version_number integer not null check (version_number > 0),
  bucket_id text not null default 'dti-artwork' check (bucket_id = 'dti-artwork'),
  storage_path text not null unique check (storage_path ~ '^commerce/[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9a-f]{64}$'),
  original_file_name text not null check (length(original_file_name) between 1 and 240),
  format text not null check (format in ('PNG', 'PDF', 'AI', 'PSD', 'SVG', 'CDR')),
  mime_type text not null check (length(mime_type) between 1 and 120),
  file_size_bytes bigint not null check (file_size_bytes between 1 and 20971520),
  sha256_hex text not null check (sha256_hex ~ '^[0-9a-f]{64}$'),
  validation_status text not null check (validation_status in ('passed', 'manual_review')),
  validation_summary jsonb not null default '{}'::jsonb check (jsonb_typeof(validation_summary) = 'object'),
  uploaded_by uuid references auth.users(id) on delete set null,
  uploaded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (order_line_id, version_number)
);

create table public.commerce_order_artwork_events (
  id uuid primary key default gen_random_uuid(),
  artwork_version_id uuid not null references public.commerce_order_artwork_versions(id) on delete cascade,
  event_type text not null check (event_type in ('upload_validated')),
  actor_user_id uuid references auth.users(id) on delete set null,
  actor_kind text not null check (actor_kind in ('customer', 'system')),
  idempotency_key text not null unique,
  details jsonb not null default '{}'::jsonb check (jsonb_typeof(details) = 'object'),
  created_at timestamptz not null default now()
);

create table public.commerce_order_artwork_acceptances (
  id uuid primary key default gen_random_uuid(),
  artwork_version_id uuid not null unique references public.commerce_order_artwork_versions(id) on delete cascade,
  idempotency_key uuid not null unique,
  acceptance_statement_version text not null check (acceptance_statement_version = 'reference-approval-v1'),
  accepted_by uuid references auth.users(id) on delete set null,
  accepted_at timestamptz not null default now(),
  actor_kind text not null check (actor_kind in ('customer_account', 'customer_guest'))
);

create index commerce_order_artwork_versions_line_created_idx
  on public.commerce_order_artwork_versions(order_line_id, version_number desc);
create index commerce_order_artwork_events_version_created_idx
  on public.commerce_order_artwork_events(artwork_version_id, created_at desc);

alter table public.commerce_order_artwork_versions enable row level security;
alter table public.commerce_order_artwork_events enable row level security;
alter table public.commerce_order_artwork_acceptances enable row level security;

revoke all on public.commerce_order_artwork_versions, public.commerce_order_artwork_events, public.commerce_order_artwork_acceptances from public, anon, authenticated;
grant select, insert, update, delete on public.commerce_order_artwork_versions, public.commerce_order_artwork_events, public.commerce_order_artwork_acceptances to service_role;
