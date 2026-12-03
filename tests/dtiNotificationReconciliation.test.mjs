import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { resolutionStatus, validateDtiNotificationResolution } from '../supabase/functions/_shared/dtiNotificationReconciliation.mjs'
import { hashDtiNotificationEvidence } from '../src/admin/services/dtiNotificationEvidence.mjs'

const proposal = await readFile(new URL('../supabase/proposals/dti_notification_reconciliation.sql', import.meta.url), 'utf8')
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
  assert.match(proposal, /select \* into v_outbox[\s\S]*?for update/i)
  assert.match(proposal, /delivery_status <> p_expected_status/i)
  assert.match(proposal, /operation_key text not null unique/i)
  assert.match(proposal, /update public\.dti_notification_outbox[\s\S]*?insert into public\.dti_notification_reconciliations/i)
  assert.match(proposal, /attempt_count >= 6/i)
  assert.match(proposal, /evidence_digest text check/i)
  assert.match(proposal, /revoke all on function public\.dti_resolve_customer_notification[\s\S]*?from public, anon, authenticated/i)
  assert.doesNotMatch(proposal, /grant execute[\s\S]*?to (?:public|anon|authenticated)/i)
})

test('staff endpoint enforces manage_notifications and hashes only supplied evidence digests', () => {
  assert.match(operations, /permissions\.includes\('manage_notifications'\)/)
  assert.match(operations, /dti_resolve_customer_notification/)
  assert.match(operations, /validateDtiNotificationResolution/)
  assert.match(operations, /p_evidence_digest: evidenceDigest \|\| null/)
  assert.doesNotMatch(operations, /p_evidence_digest:[^\n]*evidenceReference/)
})
