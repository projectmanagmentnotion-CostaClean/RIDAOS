import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const migration = await readFile(new URL('../supabase/migrations/20270102130000_commerce_club_ledger_v1.sql', import.meta.url), 'utf8')
const rollback = await readFile(new URL('../supabase/rollback/commerce-club-ledger-v1.sql', import.meta.url), 'utf8')
const design = await readFile(new URL('../docs/commerce/COMMERCE_CLUB_LEDGER_SCHEMA_CANDIDATE.md', import.meta.url), 'utf8')
const integration = await readFile(new URL('../supabase/tests/commerce-club-ledger.integration.sql', import.meta.url), 'utf8')

test('Club ledger candidate is server-owned, append-only, and isolated from client table access', () => {
  assert.match(migration, /create table public\.commerce_club_ledger_entries/i)
  assert.match(migration, /customer_id uuid not null/i)
  assert.match(migration, /deletion\/retention linkage awaits an approved privacy rule/i)
  assert.match(migration, /unique \(customer_id, idempotency_key\)/i)
  assert.match(migration, /alter table public\.commerce_club_ledger_entries enable row level security/i)
  assert.match(migration, /revoke all on public\.commerce_club_ledger_entries from public, anon, authenticated, service_role/i)
  assert.match(migration, /security definer\s+set search_path = ''/i)
  assert.match(migration, /coalesce\(auth\.role\(\), ''\) <> 'service_role'/i)
  assert.match(migration, /grant execute on function public\.commerce_club_append_ledger_entry[\s\S]*?to service_role/i)
})

test('Club ledger candidate enforces serialized idempotency, non-negative balance, and one exact reversal', () => {
  assert.match(migration, /pg_advisory_xact_lock/i)
  assert.match(migration, /idempotency_conflict/i)
  assert.match(migration, /insufficient_points_or_unsafe_balance/i)
  assert.match(migration, /commerce_club_ledger_one_reversal_idx/i)
  assert.match(migration, /unique index commerce_club_ledger_one_reversal_idx[\s\S]*?where reverses_entry_id is not null/i)
  assert.match(migration, /foreign key \(reverses_entry_id, customer_id\)/i)
  assert.match(migration, /'idempotentReplay', true/i)
  assert.match(migration, /'idempotentReplay', false/i)
})

test('Club schema remains a non-commercial candidate and rollback protects ledger history', () => {
  const executableSql = migration.replace(/^\s*--.*$/gm, '')
  assert.doesNotMatch(executableSql, /points_to_currency|reward_id|tier_id|expires_at|discount_cents/i)
  assert.match(design, /no define acumulación por compra, valoración económica, recompensas/i)
  assert.match(design, /no aplicado a Supabase QA ni Production/i)
  assert.match(rollback, /rollback_refused_commerce_club_ledger_not_empty/i)
  assert.match(rollback, /drop function if exists public\.commerce_club_append_ledger_entry/i)
  assert.doesNotMatch(rollback, /drop\s+(?:table|function)[^;]+cascade/i)
  assert.match(integration, /request\.jwt\.claim\.role', 'authenticated'/i)
  assert.match(integration, /commerce_club_ledger_cross_customer_reversal_accepted/i)
  assert.match(integration, /commerce_club_ledger_second_reversal_accepted/i)
  assert.match(integration, /commerce_club_ledger_null_event_kind_accepted/i)
  assert.match(integration, /\brollback\s*;\s*$/i)
  assert.doesNotMatch(integration, /\bcommit\s*;/i)
})

