-- Local Commerce V2 candidate only. Do not apply remotely before privacy/legal and isolated QA review.
-- Stores only profile contact fields and customer-owned reusable addresses; order snapshots stay separate.

create table public.commerce_customer_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (
    display_name = btrim(display_name) and length(display_name) between 1 and 120
  ),
  phone text not null check (
    phone = btrim(phone) and length(phone) between 1 and 40
  ),
  company text check (
    company is null or (company = btrim(company) and length(company) between 1 and 120)
  ),
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create table public.commerce_customer_addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null check (
    label = btrim(label) and length(label) between 1 and 80
  ),
  recipient_name text not null check (
    recipient_name = btrim(recipient_name) and length(recipient_name) between 1 and 120
  ),
  company text check (
    company is null or (company = btrim(company) and length(company) between 1 and 120)
  ),
  phone text not null check (
    phone = btrim(phone) and length(phone) between 1 and 40
  ),
  address_line_1 text not null check (
    address_line_1 = btrim(address_line_1) and length(address_line_1) between 1 and 180
  ),
  address_line_2 text check (
    address_line_2 is null or (address_line_2 = btrim(address_line_2) and length(address_line_2) between 1 and 180)
  ),
  locality text not null check (
    locality = btrim(locality) and length(locality) between 1 and 120
  ),
  province text not null check (
    province = btrim(province) and length(province) between 1 and 120
  ),
  postal_code text not null check (
    postal_code = btrim(postal_code) and length(postal_code) between 3 and 16
  ),
  country_code text not null check (country_code ~ '^[A-Z]{2}$'),
  is_default_shipping boolean not null default false,
  is_default_billing boolean not null default false,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create index commerce_customer_addresses_owner_created_idx
  on public.commerce_customer_addresses(user_id, created_at desc);
create unique index commerce_customer_addresses_one_default_shipping_idx
  on public.commerce_customer_addresses(user_id) where is_default_shipping;
create unique index commerce_customer_addresses_one_default_billing_idx
  on public.commerce_customer_addresses(user_id) where is_default_billing;

create function public.commerce_customer_account_set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

create trigger commerce_customer_profiles_set_updated_at
  before update on public.commerce_customer_profiles
  for each row execute function public.commerce_customer_account_set_updated_at();
create trigger commerce_customer_addresses_set_updated_at
  before update on public.commerce_customer_addresses
  for each row execute function public.commerce_customer_account_set_updated_at();

alter table public.commerce_customer_profiles enable row level security;
alter table public.commerce_customer_addresses enable row level security;

create policy commerce_customer_profiles_select_own
  on public.commerce_customer_profiles for select to authenticated
  using (auth.uid() = user_id);
create policy commerce_customer_profiles_insert_own
  on public.commerce_customer_profiles for insert to authenticated
  with check (auth.uid() = user_id);
create policy commerce_customer_profiles_update_own
  on public.commerce_customer_profiles for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
create policy commerce_customer_profiles_delete_own
  on public.commerce_customer_profiles for delete to authenticated
  using (auth.uid() = user_id);

create policy commerce_customer_addresses_select_own
  on public.commerce_customer_addresses for select to authenticated
  using (auth.uid() = user_id);
create policy commerce_customer_addresses_insert_own
  on public.commerce_customer_addresses for insert to authenticated
  with check (auth.uid() = user_id);
create policy commerce_customer_addresses_update_own
  on public.commerce_customer_addresses for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
create policy commerce_customer_addresses_delete_own
  on public.commerce_customer_addresses for delete to authenticated
  using (auth.uid() = user_id);

revoke all on public.commerce_customer_profiles, public.commerce_customer_addresses
  from public, anon, authenticated;
grant select, insert, update, delete
  on public.commerce_customer_profiles, public.commerce_customer_addresses to authenticated;
revoke all on function public.commerce_customer_account_set_updated_at() from public, anon, authenticated;
grant execute on function public.commerce_customer_account_set_updated_at() to authenticated, service_role;

