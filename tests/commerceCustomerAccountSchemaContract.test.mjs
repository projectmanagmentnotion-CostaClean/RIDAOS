import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const migration = await readFile(new URL('../supabase/migrations/20261230160000_commerce_customer_account_v1.sql', import.meta.url), 'utf8')
const rollback = await readFile(new URL('../supabase/rollback/commerce-customer-account-v1.sql', import.meta.url), 'utf8')
const design = await readFile(new URL('../docs/commerce/COMMERCE_CUSTOMER_ACCOUNT_SCHEMA_CANDIDATE.md', import.meta.url), 'utf8')

test('customer account candidate stores minimal profile fields and customer-owned addresses', () => {
  assert.match(migration, /create table public\.commerce_customer_profiles/i)
  assert.match(migration, /create table public\.commerce_customer_addresses/i)
  assert.match(migration, /user_id uuid primary key references auth\.users\(id\) on delete cascade/i)
  assert.match(migration, /address_line_1 text not null/i)
  assert.match(migration, /country_code text not null check \(country_code ~ '\^\[A-Z\]\{2\}\$'\)/i)
  assert.doesNotMatch(migration, /email|payment|stripe|marketing|consent|dti_/i)
})

test('account tables enforce per-user CRUD with RLS and one default address of each purpose', () => {
  assert.match(migration, /alter table public\.commerce_customer_profiles enable row level security/i)
  assert.match(migration, /alter table public\.commerce_customer_addresses enable row level security/i)
  for (const table of ['profiles', 'addresses']) {
    for (const operation of ['select', 'insert', 'update', 'delete']) {
      assert.match(migration, new RegExp(`commerce_customer_${table}_${operation}_own`,'i'))
    }
  }
  assert.match(migration, /commerce_customer_profiles_select_own[\s\S]*?using \(auth\.uid\(\) = user_id\)/i)
  assert.match(migration, /commerce_customer_profiles_insert_own[\s\S]*?with check \(auth\.uid\(\) = user_id\)/i)
  assert.match(migration, /commerce_customer_profiles_update_own[\s\S]*?using \(auth\.uid\(\) = user_id\)\s+with check \(auth\.uid\(\) = user_id\)/i)
  assert.match(migration, /commerce_customer_addresses_delete_own[\s\S]*?using \(auth\.uid\(\) = user_id\)/i)
  assert.match(migration, /one_default_shipping/i)
  assert.match(migration, /one_default_billing/i)
  assert.match(migration, /revoke all on public\.commerce_customer_profiles, public\.commerce_customer_addresses\s+from public, anon, authenticated/i)
  assert.match(migration, /to authenticated/i)
  assert.match(design, /`auth\.uid\(\) = user_id`/i)
  assert.match(design, /no se ha aplicado/i)
})

test('account rollback refuses existing personal data and has no cascade drop', () => {
  assert.match(rollback, /rollback_refused_commerce_customer_addresses_not_empty/i)
  assert.match(rollback, /rollback_refused_commerce_customer_profiles_not_empty/i)
  assert.doesNotMatch(rollback, /drop\s+(?:table|function)[^;]+cascade/i)
})

