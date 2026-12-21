const LIVE_ENABLED_VALUE = 'true'

export function normalizeStripeMode(value) {
  if (value === undefined || value === null) return 'test'
  if (value === 'test' || value === 'live') return value
  throw new Error('stripe_mode_invalid')
}

export function canCreateStripePayment(mode, env) {
  if (mode === 'test') return true
  if (mode !== 'live') return false
  return env.DTI_STRIPE_LIVE_ENABLED === 'true' && env.DTI_STRIPE_LIVE_PAYMENTS_ENABLED === 'true'
}

export function resolveStripeSecretKey(mode, env) {
  if (mode !== 'test' && mode !== 'live') throw new Error('stripe_mode_invalid')
  if (mode === 'live' && env.DTI_STRIPE_LIVE_ENABLED !== LIVE_ENABLED_VALUE) {
    throw new Error('stripe_live_disabled')
  }

  const secretKey = mode === 'live'
    ? env.STRIPE_SECRET_KEY_LIVE
    : env.STRIPE_SECRET_KEY_TEST ?? env.STRIPE_SECRET_KEY
  const requiredPrefix = mode === 'live' ? 'sk_live_' : 'sk_test_'
  if (typeof secretKey !== 'string' || !secretKey.startsWith(requiredPrefix)) {
    throw new Error('stripe_secret_key_mode_mismatch')
  }
  return secretKey
}

export function resolveStripeWebhookSecret(mode, env) {
  if (mode !== 'test' && mode !== 'live') throw new Error('stripe_mode_invalid')
  if (mode === 'live' && env.DTI_STRIPE_LIVE_ENABLED !== LIVE_ENABLED_VALUE) {
    throw new Error('stripe_live_disabled')
  }

  const webhookSecret = mode === 'live'
    ? env.STRIPE_WEBHOOK_SECRET_LIVE
    : env.STRIPE_WEBHOOK_SECRET_TEST ?? env.STRIPE_WEBHOOK_SECRET
  if (typeof webhookSecret !== 'string' || !webhookSecret.startsWith('whsec_')) {
    throw new Error('stripe_webhook_secret_missing')
  }
  return webhookSecret
}

export function resolveStripeCredentials(mode, env) {
  return {
    mode,
    secretKey: resolveStripeSecretKey(mode, env),
    webhookSecret: resolveStripeWebhookSecret(mode, env),
    livemode: mode === 'live',
  }
}

export function isStripeIntentForMode(intent, mode) {
  return Boolean(intent && (mode === 'test' || mode === 'live') && intent.livemode === (mode === 'live'))
}

export function isStripeEventForMode(event, mode) {
  return Boolean(event && (mode === 'test' || mode === 'live') && event.livemode === (mode === 'live'))
}

export function stripeRequestModeMatches(expectedMode, serverMode) {
  return (serverMode === 'test' || serverMode === 'live') && expectedMode === serverMode
}

export function stripeEventIdForMode(eventId, mode) {
  if (typeof eventId !== 'string' || !eventId || (mode !== 'test' && mode !== 'live')) throw new Error('stripe_event_identity_invalid')
  return mode === 'live' ? `live:${eventId}` : eventId
}

export function isStripeAttemptForMode(idempotencyKey, orderId, mode) {
  if (typeof idempotencyKey !== 'string' || typeof orderId !== 'string') return false
  if (mode === 'live') return idempotencyKey.startsWith(`dti-live-${orderId}-`)
  if (mode !== 'test') return false
  return idempotencyKey.startsWith(`dti-test-${orderId}-`) || idempotencyKey.startsWith(`dti-${orderId}-`)
}
