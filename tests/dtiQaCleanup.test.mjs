import test from 'node:test'
import assert from 'node:assert/strict'
import { validateDtiQaArtworkCleanup, validateDtiQaGuestOrderCleanup } from '../supabase/functions/_shared/dtiQaCleanup.mjs'
import { dtiOrderIdempotencyPrefix, DTI_QA_ORDER_IDEMPOTENCY_PREFIX } from '../src/features/dtf/dtiOrderIdempotency.mjs'

const orderId = 'c11a031e-aee8-4c7a-bac7-e28ba34f0c27'
const fileId = '6b66e9d8-11aa-46c1-8f02-d68e0ea9e218'
const uploadId = '5fcd4c9c-9bf5-4db4-b6dc-e093985a55c4'
const path = `${orderId}/${uploadId}/qa-artwork.png`

function safeCase(overrides = {}) {
  return {
    projectUrl: 'https://uzldkpnenmfjfwqfkhre.supabase.co',
    orderId,
    confirmation: `DELETE_DTI_QA_ARTWORK:${orderId}`,
    order: {
      id: orderId,
      idempotency_key: 'dti-qa-e2e-run-01-order-a',
      customer_email: 'qa-customer@example.invalid',
      owner_id: '744645f9-9916-4d8c-ae69-fcbf8f1b6df5',
      adaptation_requested: true,
      status: 'awaiting_artwork_review',
      payment_status: 'not_ready',
    },
    owner: {
      id: '744645f9-9916-4d8c-ae69-fcbf8f1b6df5',
      email: 'qa-customer@example.invalid',
      app_metadata: { dti_qa_synthetic: true },
    },
    paymentAttempts: [],
    bucket: { id: 'dti-artwork', public: false },
    artworkFiles: [{ id: fileId, order_id: orderId }],
    artworkVersions: [{ artwork_file_id: fileId, bucket_id: 'dti-artwork', storage_path: path }],
    ...overrides,
  }
}

test('allows only exact paths belonging to a confirmed synthetic unpaid QA order', () => {
  assert.deepEqual(validateDtiQaArtworkCleanup(safeCase()), { ok: true, paths: [path] })
})

test('rejects another Supabase project and malformed project URLs', () => {
  assert.equal(validateDtiQaArtworkCleanup(safeCase({ projectUrl: 'https://other-project.supabase.co' })).reason, 'wrong_project')
  assert.equal(validateDtiQaArtworkCleanup(safeCase({ projectUrl: 'http://uzldkpnenmfjfwqfkhre.supabase.co' })).reason, 'wrong_project')
})

test('requires the exact order id in the explicit confirmation', () => {
  assert.equal(validateDtiQaArtworkCleanup(safeCase({ confirmation: 'DELETE_DTI_QA_ARTWORK:other' })).reason, 'confirmation_required')
  assert.equal(validateDtiQaArtworkCleanup(safeCase({ orderId: 'not-a-uuid' })).reason, 'confirmation_required')
})

test('rejects non-synthetic orders, non-synthetic owners, paid states, or any payment attempt', () => {
  assert.equal(validateDtiQaArtworkCleanup(safeCase({ order: { ...safeCase().order, idempotency_key: 'customer-order' } })).reason, 'not_synthetic_unpaid_order')
  assert.equal(validateDtiQaArtworkCleanup(safeCase({ owner: { ...safeCase().owner, app_metadata: {} } })).reason, 'not_synthetic_owner')
  assert.equal(validateDtiQaArtworkCleanup(safeCase({ owner: { ...safeCase().owner, email: 'different@example.invalid' } })).reason, 'not_synthetic_owner')
  assert.equal(validateDtiQaArtworkCleanup(safeCase({ order: { ...safeCase().order, payment_status: 'paid' } })).reason, 'not_synthetic_unpaid_order')
  assert.equal(validateDtiQaArtworkCleanup(safeCase({ paymentAttempts: [{ id: 'attempt' }] })).reason, 'payment_attempt_exists')
})

test('requires the private DTI bucket and refuses unassociated or cross-order paths', () => {
  assert.equal(validateDtiQaArtworkCleanup(safeCase({ bucket: { id: 'dti-artwork', public: true } })).reason, 'bucket_not_private')
  assert.equal(validateDtiQaArtworkCleanup(safeCase({ artworkVersions: [{ artwork_file_id: fileId, bucket_id: 'other', storage_path: path }] })).reason, 'artwork_version_not_order_scoped')
  assert.equal(validateDtiQaArtworkCleanup(safeCase({ artworkVersions: [{ artwork_file_id: fileId, bucket_id: 'dti-artwork', storage_path: `other/${uploadId}/x.png` }] })).reason, 'invalid_storage_path')
  assert.equal(validateDtiQaArtworkCleanup(safeCase({ artworkVersions: [{ artwork_file_id: 'dc1875c6-40da-4a2d-a4b4-c63b9d4342d9', bucket_id: 'dti-artwork', storage_path: path }] })).reason, 'artwork_version_not_order_scoped')
})

test('returns no paths when the synthetic order has no artwork metadata', () => {
  const result = validateDtiQaArtworkCleanup(safeCase({ artworkFiles: [], artworkVersions: [] }))
  assert.deepEqual(result, { ok: true, paths: [] })
})

test('allows deletion only for a token-matched guest QA order with canceled test intents or one fully refunded TEST payment', () => {
  const tokenHash = 'a'.repeat(64)
  const guestOrder = { ...safeCase().order, owner_id: null, guest_access_token_hash: tokenHash }
  const attempts = [{ id: 'attempt-1', stripe_payment_intent_id: 'pi_test_1', status: 'cancelled' }]
  const stripeIntents = [{ id: 'pi_test_1', livemode: false, status: 'canceled' }]
  const base = { projectUrl: 'https://uzldkpnenmfjfwqfkhre.supabase.co', orderId, confirmation: `DELETE_DTI_QA_ORDER:${orderId}`,
    order: guestOrder, guestTokenHash: tokenHash, paymentAttempts: attempts, stripeIntents }
  assert.deepEqual(validateDtiQaGuestOrderCleanup(base), { ok: true })
  assert.deepEqual(validateDtiQaGuestOrderCleanup({ ...base, paymentAttempts: [], stripeIntents: [] }), { ok: true })
  assert.deepEqual(validateDtiQaGuestOrderCleanup({ ...base, order: { ...guestOrder, adaptation_requested: false } }), { ok: true })
  assert.equal(validateDtiQaGuestOrderCleanup({ ...base, guestTokenHash: 'b'.repeat(64) }).reason, 'not_synthetic_guest_order')
  assert.equal(validateDtiQaGuestOrderCleanup({ ...base, stripeIntents: [{ ...stripeIntents[0], livemode: true }] }).reason, 'stripe_test_intent_not_cancelled')
  assert.equal(validateDtiQaGuestOrderCleanup({ ...base, stripeIntents: [{ ...stripeIntents[0], status: 'succeeded' }] }).reason, 'stripe_test_intent_not_cancelled')
  assert.equal(validateDtiQaGuestOrderCleanup({ ...base, paymentAttempts: [{ ...attempts[0], status: 'requires_payment_method' }] }).reason, 'stripe_test_intent_not_fully_refunded')
  assert.equal(validateDtiQaGuestOrderCleanup({ ...base, order: { ...guestOrder, idempotency_key: 'real-order' } }).reason, 'not_synthetic_guest_order')
  assert.equal(validateDtiQaGuestOrderCleanup({ ...base, order: { ...guestOrder, customer_email: 'real@example.com' } }).reason, 'not_synthetic_guest_order')

  const refundedAttempt = { ...attempts[0], status: 'succeeded', amount_cents: 1500, currency_code: 'eur' }
  const charge = { id: 'ch_test_1', payment_intent: 'pi_test_1', livemode: false, refunded: true, amount: 1500, amount_refunded: 1500, currency: 'eur' }
  const refundedIntent = { id: 'pi_test_1', livemode: false, status: 'succeeded', amount: 1500, amount_received: 1500, currency: 'eur', latest_charge: charge }
  const refundedOrder = { ...guestOrder, status: 'paid_awaiting_technical_review', payment_status: 'paid', total_cents: 1500, currency_code: 'eur' }
  const refundedCase = { ...base, order: refundedOrder, paymentAttempts: [refundedAttempt], stripeIntents: [refundedIntent] }
  assert.deepEqual(validateDtiQaGuestOrderCleanup(refundedCase), { ok: true })
  assert.equal(validateDtiQaGuestOrderCleanup({ ...refundedCase, stripeIntents: [{ ...refundedIntent, livemode: true }] }).reason, 'stripe_test_intent_not_fully_refunded')
  assert.equal(validateDtiQaGuestOrderCleanup({ ...refundedCase, stripeIntents: [{ ...refundedIntent, latest_charge: { ...charge, amount_refunded: 1499, refunded: false } }] }).reason, 'stripe_test_intent_not_fully_refunded')
  assert.equal(validateDtiQaGuestOrderCleanup({ ...refundedCase, stripeIntents: [{ ...refundedIntent, latest_charge: { ...charge, payment_intent: 'pi_other' } }] }).reason, 'stripe_test_intent_not_fully_refunded')
  assert.equal(validateDtiQaGuestOrderCleanup({ ...refundedCase, paymentAttempts: [{ ...refundedAttempt, amount_cents: 1499 }] }).reason, 'stripe_test_intent_not_fully_refunded')
})

test('checkout uses the cleanup marker only for the exact isolated QA Supabase host', () => {
  assert.equal(dtiOrderIdempotencyPrefix('https://uzldkpnenmfjfwqfkhre.supabase.co'), DTI_QA_ORDER_IDEMPOTENCY_PREFIX)
  assert.equal(DTI_QA_ORDER_IDEMPOTENCY_PREFIX, 'dti-qa-e2e-')
  assert.equal(dtiOrderIdempotencyPrefix('http://uzldkpnenmfjfwqfkhre.supabase.co'), '')
  assert.equal(dtiOrderIdempotencyPrefix('https://other-project.supabase.co'), '')
  assert.equal(dtiOrderIdempotencyPrefix('not a url'), '')
})
