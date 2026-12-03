import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { resolutionStatus, validateDtiNotificationResolution } from '../supabase/functions/_shared/dtiNotificationReconciliation.mjs'
import { hashDtiNotificationEvidence } from '../src/admin/services/dtiNotificationEvidence.mjs'

const migrationDir = new URL('../supabase/migrations/', import.meta.url)
const migrationName = (await readdir(migrationDir)).find((name) => /^\d{14}_dti_notification_reconciliation\.sql$/.test(name))
assert.ok(migrationName, 'versioned DTI notification reconciliation migration exists')
const migration = await readFile(new URL(`../supabase/migrations/${migrationName}`, import.meta.url), 'utf8')
const migrationDdl = migration.split(/create or replace function/i, 1)[0]
const operations = await readFile(new URL('../supabase/functions/dti-staff-operations/index.ts', import.meta.url), 'utf8')
const evidenceDigest = 'a'.repeat(64)
const valid = { decision: 'confirmed_not_sent_retry', evidenceSource: 'brevo_log', evidenceDigest, idempotencyKey: 'operation_1234567890' }

test('notification reconciliation requires dedicated staff authorization and supported state', () => {
  assert.deepEqual(validateDtiNotificationResolution(valid, { hasPermission: false, currentStatus: 'uncertain', attemptCount: 1 }), { ok: false, code: 'insufficient_staff_permission' })
  assert.deepEqual(validateDtiNotificationResolution(valid, { hasPermission: true, currentStatus: 'pending', attemptCount: 1 }), { ok: false, code: 'notification_state_conflict' })
})

test('resolution choices map only to sent, retry, or terminal failed states', () => {
  assert.equal(resolutionStatus('confirmed_sent'), 'sent')
  assert.equal(resolutionStatus('confirmed_not_sent_retry'), 'retry')
  assert.equal(resolutionStatus('closed_no_resend'), 'failed')
  assert.throws(() => resolutionStatus('send_again'), /Invalid/)
})

test('uncertain retry requires provider evidence and respects the existing maximum attempts', () => {
  assert.equal(validateDtiNotificationResolution({ ...valid, evidenceDigest: '' }, { hasPermission: true, currentStatus: 'uncertain', attemptCount: 2 }).code, 'evidence_required')
  assert.equal(validateDtiNotificationResolution(valid, { hasPermission: true, currentStatus: 'uncertain', attemptCount: 6 }).code, 'retry_limit_reached')
  assert.equal(validateDtiNotificationResolution(valid, { hasPermission: true, currentStatus: 'uncertain', attemptCount: 5 }).ok, true)
})

test('closed without resend is auditable without provider data; unsupported evidence is rejected', () => {
  const closed = { decision: 'closed_no_resend', evidenceSource: 'none', evidenceDigest: '', idempotencyKey: 'operation_1234567890' }
  assert.equal(validateDtiNotificationResolution(closed, { hasPermission: true, currentStatus: 'failed', attemptCount: 6 }).ok, true)
  assert.equal(validateDtiNotificationResolution({ ...valid, evidenceDigest: 'private@example.test' }, { hasPermission: true, currentStatus: 'failed', attemptCount: 2 }).code, 'evidence_required')
})

test('raw provider identifiers become a fixed SHA-256 fingerprint before transport', async () => {
  const digest = await hashDtiNotificationEvidence('  brevo-message-id-123  ')
  assert.match(digest, /^[0-9a-f]{64}$/)
  assert.equal(await hashDtiNotificationEvidence('brevo-message-id-123'), digest)
  await assert.rejects(() => hashDtiNotificationEvidence(''), /Invalid/)
  await assert.rejects(() => hashDtiNotificationEvidence('x'.repeat(301)), /Invalid/)
})

test('SQL resolution serializes concurrent decisions and records the outcome atomically', () => {
  assert.match(migration, /select \* into v_outbox[\s\S]*?for update/i)
  assert.match(migration, /delivery_status <> p_expected_status/i)
  assert.match(migration, /operation_key text not null unique/i)
  assert.match(migration, /update public\.dti_notification_outbox[\s\S]*?insert into public\.dti_notification_reconciliations/i)
  assert.match(migration, /attempt_count >= 6/i)
  assert.match(migration, /evidence_digest text check/i)
  assert.match(migration, /alter table public\.dti_notification_reconciliations enable row level security/i)
  assert.match(migration, /revoke all on public\.dti_notification_reconciliations from public, anon, authenticated, service_role/i)
  assert.match(migration, /grant select on public\.dti_notification_reconciliations to service_role/i)
  assert.match(migration, /with \(security_invoker = true\)/i)
  assert.match(migration, /revoke all on function public\.dti_resolve_customer_notification[\s\S]*?from public, anon, authenticated/i)
  assert.doesNotMatch(migration, /grant execute[\s\S]*?to (?:public|anon|authenticated)/i)
  assert.match(migration, /depends on 20261203090410_dti_notification_uncertain_delivery/i)
})

test('migration application itself contains no outbox DML or worker invocation', () => {
  assert.match(migration, /Applying this migration is DDL-only/i)
  assert.doesNotMatch(migrationDdl, /^\s*(?:update|insert|delete|call)\s+(?:public\.)?dti_notification_outbox\b/im)
  assert.doesNotMatch(migrationDdl, /claim_dti_customer_notifications\s*\(/i)
})

test('staff endpoint enforces manage_notifications and hashes only supplied evidence digests', () => {
  assert.match(operations, /permissions\.includes\('manage_notifications'\)/)
  assert.match(operations, /dti_resolve_customer_notification/)
  assert.match(operations, /validateDtiNotificationResolution/)
  assert.match(operations, /p_evidence_digest: evidenceDigest \|\| null/)
  assert.doesNotMatch(operations, /p_evidence_digest:[^\n]*evidenceReference/)
})
