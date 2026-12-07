import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createDtiMarketingUnsubscribeToken, verifyDtiMarketingUnsubscribeToken, canSendDtiMarketing, DTI_MARKETING_NOTICE_TEXT as serverNotice, DTI_MARKETING_NOTICE_VERSION as serverVersion } from '../supabase/functions/_shared/dtiMarketing.mjs'
import { DTI_MARKETING_NOTICE_TEXT as checkoutNotice, DTI_MARKETING_NOTICE_VERSION as checkoutVersion, isDtiMarketingConsentCaptureEnabled } from '../src/features/dtf/dtiMarketingConsent.mjs'

const secret = 'qa-only-test-secret-value-with-at-least-32-bytes'
const contactId = 'c6eaec5e-2b89-4bd0-8d85-2be49f56c425'

test('marketing consent capture stays fail-closed until legal notice approval is evidenced', () => {
  assert.equal(isDtiMarketingConsentCaptureEnabled(undefined), false)
  assert.equal(isDtiMarketingConsentCaptureEnabled('TRUE'), false)
  assert.equal(isDtiMarketingConsentCaptureEnabled('true'), false)
})

test('checkout and server share the exact consent wording and version', () => {
  assert.equal(checkoutNotice, serverNotice)
  assert.equal(checkoutVersion, serverVersion)
})

test('unsubscribe token signs only the contact UUID and verifies', async () => {
  const token = await createDtiMarketingUnsubscribeToken(secret, contactId)
  assert.match(token, /^v1\.[0-9a-f-]{36}\.[0-9a-f]{64}$/)
  assert.equal(await verifyDtiMarketingUnsubscribeToken(secret, token), contactId)
  assert.equal(await verifyDtiMarketingUnsubscribeToken('another-qa-secret-value-with-at-least-32-bytes', token), null)
})

test('unsubscribe token rejects tampering, malformed IDs and weak secrets', async () => {
  const token = await createDtiMarketingUnsubscribeToken(secret, contactId)
  assert.equal(await verifyDtiMarketingUnsubscribeToken(secret, token.replace(/.$/, '0')), null)
  assert.equal(await verifyDtiMarketingUnsubscribeToken(secret, 'v1.not-a-contact-id.abc'), null)
  assert.equal(await verifyDtiMarketingUnsubscribeToken('short', token), null)
  await assert.rejects(() => createDtiMarketingUnsubscribeToken('short', contactId), /unavailable/)
})

test('marketing send eligibility excludes unsubscribed, missing and invalid states', () => {
  assert.equal(canSendDtiMarketing({ status: 'subscribed', unsubscribed_at: null }), true)
  assert.equal(canSendDtiMarketing({ status: 'subscribed', unsubscribed_at: '2026-12-07T10:00:00Z' }), false)
  assert.equal(canSendDtiMarketing({ status: 'unsubscribed', unsubscribed_at: null }), false)
  assert.equal(canSendDtiMarketing(null), false)
})

test('marketing endpoint is separate from transaction worker and has no delivery side effect', () => {
  const endpoint = readFileSync(new URL('../supabase/functions/dti-marketing/index.ts', import.meta.url), 'utf8')
  assert.match(endpoint, /body\.consent !== true/)
  assert.match(endpoint, /body\.confirmed !== true/)
  assert.match(endpoint, /owner_id,guest_access_token_hash,customer_email/)
  assert.doesNotMatch(endpoint, /dti-notification-worker|dti_notification_outbox|BREVO_API_KEY|DTI_EMAIL_TRANSPORT_ENABLED/)
  assert.doesNotMatch(endpoint, /fetch\s*\(/)
})

test('local SQL draft isolates private marketing records behind server-only RPCs', () => {
  const sql = readFileSync(new URL('../docs/dti/dti-marketing-consent-migration-draft.sql', import.meta.url), 'utf8')
  assert.match(sql, /enable row level security/i)
  assert.match(sql, /revoke all on dti_private\.dti_marketing_contacts from public, anon, authenticated, service_role/i)
  assert.match(sql, /grant execute on function public\.dti_record_marketing_consent[\s\S]*to service_role/i)
  assert.match(sql, /grant execute on function public\.dti_unsubscribe_marketing_contact[\s\S]*to service_role/i)
  assert.match(sql, /dti-marketing-consent:/)
  assert.match(sql, /dti-marketing-unsubscribe:/)
})
