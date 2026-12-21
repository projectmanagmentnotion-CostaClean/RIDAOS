import test from 'node:test'
import assert from 'node:assert/strict'
import { canCreateStripePayment, isStripeAttemptForMode, isStripeEventForMode, isStripeIntentForMode, normalizeStripeMode, resolveStripeCredentials, stripeEventIdForMode, stripeRequestModeMatches } from '../supabase/functions/_shared/stripeMode.mjs'

test('Live payment creation has a server-side kill switch independent of Live webhook mode', () => {
  assert.equal(canCreateStripePayment('test', {}), true)
  assert.equal(canCreateStripePayment('live', { DTI_STRIPE_LIVE_ENABLED: 'true' }), false)
  assert.equal(canCreateStripePayment('live', { DTI_STRIPE_LIVE_ENABLED: 'true', DTI_STRIPE_LIVE_PAYMENTS_ENABLED: 'false' }), false)
  assert.equal(canCreateStripePayment('live', { DTI_STRIPE_LIVE_ENABLED: 'true', DTI_STRIPE_LIVE_PAYMENTS_ENABLED: 'true' }), true)
  assert.equal(canCreateStripePayment('production', { DTI_STRIPE_LIVE_ENABLED: 'true', DTI_STRIPE_LIVE_PAYMENTS_ENABLED: 'true' }), false)
})

test('request mode matcher rejects cross-mode requests', () => {
  assert.equal(stripeRequestModeMatches('test', 'test'), true)
  assert.equal(stripeRequestModeMatches('live', 'live'), true)
  assert.equal(stripeRequestModeMatches('test', 'live'), false)
  assert.equal(stripeRequestModeMatches('live', 'test'), false)
  assert.equal(stripeRequestModeMatches('production', 'live'), false)
})

test('defaults the legacy configuration to TEST and requires test-prefixed keys', () => {
  assert.equal(normalizeStripeMode(undefined), 'test')
  assert.deepEqual(
    resolveStripeCredentials('test', { STRIPE_SECRET_KEY: 'sk_test_example', STRIPE_WEBHOOK_SECRET: 'whsec_test' }),
    { mode: 'test', secretKey: 'sk_test_example', webhookSecret: 'whsec_test', livemode: false },
  )
  assert.throws(() => resolveStripeCredentials('test', {
    STRIPE_SECRET_KEY: 'sk_live_example',
    STRIPE_WEBHOOK_SECRET: 'whsec_test',
  }), /stripe_secret_key_mode_mismatch/)
})

test('Live requires an explicit enable flag and isolated Live secrets', () => {
  assert.throws(() => resolveStripeCredentials('live', {
    STRIPE_SECRET_KEY_TEST: 'sk_test_example',
    STRIPE_WEBHOOK_SECRET_TEST: 'whsec_test',
  }), /stripe_live_disabled/)
  assert.deepEqual(
    resolveStripeCredentials('live', {
      DTI_STRIPE_LIVE_ENABLED: 'true',
      STRIPE_SECRET_KEY_LIVE: 'sk_live_example',
      STRIPE_WEBHOOK_SECRET_LIVE: 'whsec_live',
      STRIPE_SECRET_KEY_TEST: 'sk_test_example',
      STRIPE_WEBHOOK_SECRET_TEST: 'whsec_test',
    }),
    { mode: 'live', secretKey: 'sk_live_example', webhookSecret: 'whsec_live', livemode: true },
  )
  assert.throws(() => resolveStripeCredentials('live', {
    DTI_STRIPE_LIVE_ENABLED: 'true',
    STRIPE_SECRET_KEY_LIVE: 'sk_test_example',
    STRIPE_WEBHOOK_SECRET_LIVE: 'whsec_live',
  }), /stripe_secret_key_mode_mismatch/)
})

test('mode cannot be inferred from or mixed across payment intent live flags', () => {
  assert.equal(isStripeIntentForMode({ livemode: false }, 'test'), true)
  assert.equal(isStripeIntentForMode({ livemode: true }, 'test'), false)
  assert.equal(isStripeIntentForMode({ livemode: true }, 'live'), true)
  assert.equal(isStripeIntentForMode({ livemode: false }, 'live'), false)
  assert.equal(isStripeIntentForMode({ livemode: undefined }, 'test'), false)
  assert.throws(() => normalizeStripeMode('production'), /stripe_mode_invalid/)
})

test('attempt idempotency is namespaced by mode; legacy attempts are TEST only', () => {
  assert.equal(isStripeAttemptForMode('dti-test-order-abc', 'order', 'test'), true)
  assert.equal(isStripeAttemptForMode('dti-order-abc', 'order', 'test'), true)
  assert.equal(isStripeAttemptForMode('dti-live-order-abc', 'order', 'test'), false)
  assert.equal(isStripeAttemptForMode('dti-live-order-abc', 'order', 'live'), true)
  assert.equal(isStripeAttemptForMode('dti-order-abc', 'order', 'live'), false)
})

test('webhook event livemode must match the configured endpoint', () => {
  assert.equal(isStripeEventForMode({ livemode: false }, 'test'), true)
  assert.equal(isStripeEventForMode({ livemode: true }, 'test'), false)
  assert.equal(isStripeEventForMode({ livemode: true }, 'live'), true)
  assert.equal(isStripeEventForMode({ livemode: false }, 'live'), false)
  assert.equal(isStripeEventForMode({ livemode: undefined }, 'test'), false)
})

test('TEST webhook IDs preserve existing idempotency keys while Live is namespaced', () => {
  assert.equal(stripeEventIdForMode('evt_test_123', 'test'), 'evt_test_123')
  assert.equal(stripeEventIdForMode('evt_live_123', 'live'), 'live:evt_live_123')
  assert.throws(() => stripeEventIdForMode('', 'test'), /stripe_event_identity_invalid/)
})
