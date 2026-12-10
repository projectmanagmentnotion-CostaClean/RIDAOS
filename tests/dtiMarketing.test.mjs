import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildDtiMarketingUnsubscribeUrl, createDtiMarketingUnsubscribeToken, renderDtiMarketingEmail, verifyDtiMarketingUnsubscribeToken, canSendDtiMarketing, isDtiMarketingConsentCaptureEnabled as isServerMarketingConsentCaptureEnabled, DTI_MARKETING_NOTICE_TEXT as serverNotice, DTI_MARKETING_NOTICE_VERSION as serverVersion } from '../supabase/functions/_shared/dtiMarketing.mjs'
import { DTI_MARKETING_NOTICE_TEXT as checkoutNotice, DTI_MARKETING_NOTICE_VERSION as checkoutVersion, isDtiMarketingConsentCaptureEnabled } from '../src/features/dtf/dtiMarketingConsent.mjs'

const secret = 'qa-only-test-secret-value-with-at-least-32-bytes'
const contactId = 'c6eaec5e-2b89-4bd0-8d85-2be49f56c425'

test('marketing consent capture stays fail-closed until legal notice approval is evidenced', () => {
  assert.equal(isDtiMarketingConsentCaptureEnabled(undefined), false)
  assert.equal(isDtiMarketingConsentCaptureEnabled('TRUE'), false)
  assert.equal(isDtiMarketingConsentCaptureEnabled('true'), false)
  assert.equal(isServerMarketingConsentCaptureEnabled(undefined), false)
  assert.equal(isServerMarketingConsentCaptureEnabled('true'), false)
  assert.equal(isServerMarketingConsentCaptureEnabled('TRUE', true), false)
  assert.equal(isServerMarketingConsentCaptureEnabled('true', true), true)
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

test('marketing unsubscribe URL is HTTPS, host-limited and bound to the existing SPA route', async () => {
  const url = await buildDtiMarketingUnsubscribeUrl('https://dti.ridaosprint.com/', secret, contactId)
  assert.match(url, /^https:\/\/dti\.ridaosprint\.com\/#\/marketing\/baja\?token=v1\./)
  const parsed = new URL(url)
  assert.equal(await verifyDtiMarketingUnsubscribeToken(secret, new URLSearchParams(parsed.hash.split('?')[1]).get('token')), contactId)
  await assert.rejects(() => buildDtiMarketingUnsubscribeUrl('http://dti.ridaosprint.com/', secret, contactId), /unavailable/)
  await assert.rejects(() => buildDtiMarketingUnsubscribeUrl('https://dti.ridaosprint.com:8443/', secret, contactId), /unavailable/)
  await assert.rejects(() => buildDtiMarketingUnsubscribeUrl('https://attacker.example/', secret, contactId), /unavailable/)
  await assert.rejects(() => buildDtiMarketingUnsubscribeUrl('https://dti.ridaosprint.com/?next=https://attacker.example', secret, contactId), /unavailable/)
})

test('marketing email renderer always includes a safe visible unsubscribe link', async () => {
  const unsubscribeUrl = await buildDtiMarketingUnsubscribeUrl('https://dti.ridaosprint.com/', secret, contactId)
  const html = renderDtiMarketingEmail({
    subject: 'Novedades DTI <especiales>',
    preheader: 'Ideas y novedades',
    heading: 'DTI Innuro & novedades',
    message: 'Producto <profesional>\n\n15 €/m IVA incluido.',
    unsubscribeUrl,
  })
  assert.match(html, /Darme de baja de comunicaciones comerciales/)
  assert.match(html, /href="https:\/\/dti\.ridaosprint\.com\/#\/marketing\/baja\?token=v1\./)
  assert.match(html, /Novedades DTI &lt;especiales&gt;/)
  assert.match(html, /Producto &lt;profesional&gt;/)
  assert.doesNotMatch(html, /<profesional>/)
  assert.throws(() => renderDtiMarketingEmail({ subject: 'Oferta', heading: 'Oferta', message: 'Mensaje', unsubscribeUrl: 'https://attacker.example/#/marketing/baja?token=fake' }), /unavailable/)
  assert.throws(() => renderDtiMarketingEmail({ subject: 'Oferta', heading: 'Oferta', message: 'Mensaje', unsubscribeUrl: 'https://dti.ridaosprint.com/#/marketing/baja?token=fake' }), /unavailable/)
  assert.throws(() => renderDtiMarketingEmail({ subject: 'Oferta', heading: 'Oferta', message: 'Mensaje', unsubscribeUrl: unsubscribeUrl.replace('https://dti.ridaosprint.com/', 'https://dti.ridaosprint.com:8443/') }), /unavailable/)
  assert.throws(() => renderDtiMarketingEmail({ subject: 'Oferta', heading: 'Oferta', message: 'Mensaje', unsubscribeUrl: unsubscribeUrl.replace('dti.ridaosprint.com/#', 'dti.ridaosprint.com/nested/#') }), /unavailable/)
  assert.throws(() => renderDtiMarketingEmail({ subject: 'Oferta', heading: 'Oferta', message: 'Mensaje', unsubscribeUrl: `${unsubscribeUrl}&token=duplicate` }), /unavailable/)
  assert.throws(() => renderDtiMarketingEmail({ subject: 'Oferta', heading: 'Oferta', message: 'Mensaje', unsubscribeUrl: `${unsubscribeUrl}&redirect=https://attacker.example` }), /unavailable/)
})

test('marketing send eligibility excludes unsubscribed, invalid, bounced, complained and suppressed contacts', () => {
  assert.equal(canSendDtiMarketing({ status: 'subscribed', unsubscribed_at: null, suppressed_at: null, suppression_reason: null }), true)
  assert.equal(canSendDtiMarketing({ status: 'subscribed', unsubscribed_at: '2026-12-07T10:00:00Z' }), false)
  assert.equal(canSendDtiMarketing({ status: 'unsubscribed', unsubscribed_at: null }), false)
  assert.equal(canSendDtiMarketing({ status: 'suppressed', suppression_reason: 'hard_bounce' }), false)
  assert.equal(canSendDtiMarketing({ status: 'bounced' }), false)
  assert.equal(canSendDtiMarketing({ status: 'complained' }), false)
  assert.equal(canSendDtiMarketing({ status: 'invalid' }), false)
  assert.equal(canSendDtiMarketing({ status: 'subscribed', suppressed_at: '2026-12-08T10:00:00Z' }), false)
  assert.equal(canSendDtiMarketing({ status: 'subscribed', suppression_reason: 'complaint' }), false)
  assert.equal(canSendDtiMarketing(null), false)
})

test('marketing endpoint is separate from transaction worker and has no delivery side effect', () => {
  const endpoint = readFileSync(new URL('../supabase/functions/dti-marketing/index.ts', import.meta.url), 'utf8')
  assert.match(endpoint, /body\.consent !== true/)
  assert.match(endpoint, /body\.confirmed !== true/)
  assert.match(endpoint, /owner_id,guest_access_token_hash,customer_email/)
  assert.doesNotMatch(endpoint, /dti-notification-worker|dti_notification_outbox|BREVO_API_KEY|DTI_EMAIL_TRANSPORT_ENABLED/)
  assert.doesNotMatch(endpoint, /fetch\s*\(/)
  assert.match(endpoint, /if \(body\.action === 'subscribe'\) \{\s*if \(!isDtiMarketingConsentCaptureEnabled\(Deno\.env\.get\('DTI_MARKETING_CONSENT_ENABLED'\)\)\) return reply\(request, \{ error: 'consent_capture_disabled' \}, 503\)/)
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
