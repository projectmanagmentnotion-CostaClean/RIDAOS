import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const migrationPath = new URL('../supabase/migrations/20261205103804_dti_notification_suppression.sql', import.meta.url)
const migration = await readFile(migrationPath, 'utf8')

const historicalOutboxIds = [
  'cfe303b5-7b0f-4c7b-9a53-0d3c1fa709cf',
  'a9595640-7ab4-4813-8d43-b8d7a438299f',
  'aa4332fb-7476-4356-bae6-bf763b433354',
  '81f9c3b1-44bc-4675-97a1-887ed06b2d0b',
]

test('suppression history is append-only, private, auditable, and linked to outbox and actor', () => {
  assert.match(migration, /create table dti_private\.dti_notification_suppressions[\s\S]*?outbox_id uuid not null references public\.dti_notification_outbox\(id\) on delete restrict/i)
  assert.match(migration, /actor_user_id uuid not null references auth\.users\(id\) on delete restrict/i)
  assert.match(migration, /reason_code text not null[\s\S]*?evidence_reference text not null[\s\S]*?operation_key text not null unique/i)
  assert.match(migration, /enable row level security/i)
  assert.match(migration, /revoke all on dti_private\.dti_notification_suppressions from public, anon, authenticated, service_role/i)
  assert.match(migration, /before update or delete on dti_private\.dti_notification_suppressions/i)
  assert.match(migration, /on delete restrict/i)
  assert.match(migration, /create unique index[\s\S]*?where action = 'suppressed'/i)
})

test('suppression is audited before the immutable outbox flag can be set and cannot be cleared', () => {
  assert.match(migration, /insert into dti_private\.dti_notification_suppressions\([\s\S]*?'suppressed'/i)
  assert.match(migration, /set send_suppressed_at = v_now/i)
  assert.match(migration, /notification_suppression_cannot_be_cleared/i)
  assert.match(migration, /notification_suppression_audit_required/i)
  assert.match(migration, /send_suppressed_at is null\s+or \(delivery_status in \('pending', 'retry'\) and sent_at is null and claimed_at is null\)/i)
  assert.match(migration, /action text not null check \(action in \('suppressed', 'metadata_amended'\)\)/i)
  assert.doesNotMatch(migration, /action in \([^)]*unsuppress/i)
})

test('claim RPC excludes every suppressed row on normal claims, retries, and lease recovery', () => {
  const claim = migration.match(/create or replace function dti_private\.claim_dti_customer_notifications\([\s\S]*?\n\$\$;/i)?.[0]
  assert.ok(claim, 'migration must replace the database claim function')
  assert.match(claim, /delivery_status in \('pending', 'retry'\)[\s\S]*?send_suppressed_at is null/i)
  assert.match(claim, /delivery_status = 'processing'[\s\S]*?send_suppressed_at is null/i)
  assert.match(claim, /for update skip locked/i)
  assert.match(claim, /attempt_count < 6/i)
  assert.doesNotMatch(claim, /delivery_status in \([^)]*suppressed/i)
})

test('only service role can reach permission-checked suppression RPCs and migration has no QA fixture data', () => {
  assert.match(migration, /p\.permission = 'manage_notifications'/i)
  assert.match(migration, /revoke all on function public\.dti_suppress_customer_notification[\s\S]*?from public, anon, authenticated/i)
  assert.match(migration, /grant execute on function public\.dti_suppress_customer_notification[\s\S]*?to service_role/i)
  assert.match(migration, /revoke all on function public\.dti_amend_customer_notification_suppression[\s\S]*?from public, anon, authenticated/i)
  assert.match(migration, /grant execute on function public\.dti_amend_customer_notification_suppression[\s\S]*?to service_role/i)
  const suppress = migration.match(/create or replace function dti_private\.suppress_dti_customer_notification\([\s\S]*?\n\$\$;/i)?.[0]
  assert.ok(suppress)
  assert.doesNotMatch(suppress, /set\s+delivery_status\s*=|set\s+sent_at\s*=/i)
  for (const id of historicalOutboxIds) assert.equal(migration.includes(id), false, `generic migration must not embed QA outbox ${id}`)
  assert.doesNotMatch(migration, /delete from|truncate|drop table/i)
})
