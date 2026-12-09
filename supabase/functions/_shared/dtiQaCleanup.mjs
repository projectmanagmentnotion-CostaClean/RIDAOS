export const DTI_QA_CLEANUP_PROJECT_REF = 'uzldkpnenmfjfwqfkhre'
export const DTI_QA_SYNTHETIC_ORDER_PREFIX = 'dti-qa-e2e-'
export const DTI_QA_SYNTHETIC_EMAIL_SUFFIX = '@example.invalid'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const CLEANUP_ORDER_STATUSES = new Set([
  'awaiting_artwork',
  'awaiting_artwork_review',
  'awaiting_manual_timeline',
  'awaiting_payment',
])

export function isDtiQaProjectUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && url.hostname === `${DTI_QA_CLEANUP_PROJECT_REF}.supabase.co`
  } catch {
    return false
  }
}

export function validateDtiQaArtworkCleanup({
  projectUrl,
  orderId,
  confirmation,
  order,
  owner,
  paymentAttempts,
  bucket,
  artworkFiles,
  artworkVersions,
}) {
  if (!isDtiQaProjectUrl(projectUrl)) return { ok: false, reason: 'wrong_project' }
  if (typeof orderId !== 'string' || !UUID_PATTERN.test(orderId) || confirmation !== `DELETE_DTI_QA_ARTWORK:${orderId}`) {
    return { ok: false, reason: 'confirmation_required' }
  }
  if (!order || order.id !== orderId
    || typeof order.idempotency_key !== 'string'
    || !order.idempotency_key.startsWith(DTI_QA_SYNTHETIC_ORDER_PREFIX)
    || typeof order.customer_email !== 'string'
    || !order.customer_email.toLowerCase().endsWith(DTI_QA_SYNTHETIC_EMAIL_SUFFIX)
    || order.adaptation_requested !== true
    || !CLEANUP_ORDER_STATUSES.has(order.status)
    || order.payment_status !== 'not_ready') {
    return { ok: false, reason: 'not_synthetic_unpaid_order' }
  }
  if (!owner || owner.id !== order.owner_id
    || owner.app_metadata?.dti_qa_synthetic !== true
    || typeof owner.email !== 'string'
    || !owner.email.toLowerCase().endsWith(DTI_QA_SYNTHETIC_EMAIL_SUFFIX)
    || owner.email.toLowerCase() !== order.customer_email.toLowerCase()) {
    return { ok: false, reason: 'not_synthetic_owner' }
  }
  if (!Array.isArray(paymentAttempts) || paymentAttempts.length !== 0) return { ok: false, reason: 'payment_attempt_exists' }
  if (!bucket || bucket.id !== 'dti-artwork' || bucket.public !== false) return { ok: false, reason: 'bucket_not_private' }
  if (!Array.isArray(artworkFiles) || !Array.isArray(artworkVersions)) return { ok: false, reason: 'invalid_artwork_metadata' }

  const fileIds = new Set()
  for (const file of artworkFiles) {
    if (!file || file.order_id !== orderId || typeof file.id !== 'string' || !UUID_PATTERN.test(file.id) || fileIds.has(file.id)) {
      return { ok: false, reason: 'artwork_file_not_order_scoped' }
    }
    fileIds.add(file.id)
  }

  const paths = []
  const seenPaths = new Set()
  for (const version of artworkVersions) {
    if (!version || !fileIds.has(version.artwork_file_id) || version.bucket_id !== 'dti-artwork'
      || typeof version.storage_path !== 'string' || seenPaths.has(version.storage_path)) {
      return { ok: false, reason: 'artwork_version_not_order_scoped' }
    }
    const parts = version.storage_path.split('/')
    if (parts.length !== 3 || parts[0] !== orderId || !UUID_PATTERN.test(parts[1])
      || !parts[2] || parts[2] === '.' || parts[2] === '..' || /[\u0000-\u001f\u007f]/.test(parts[2])) {
      return { ok: false, reason: 'invalid_storage_path' }
    }
    seenPaths.add(version.storage_path)
    paths.push(version.storage_path)
  }

  return { ok: true, paths }
}

/** Additional guard for deleting one guest-owned synthetic QA order. */
export function validateDtiQaGuestOrderCleanup({ projectUrl, orderId, confirmation, order, guestTokenHash, paymentAttempts, stripeIntents }) {
  if (!isDtiQaProjectUrl(projectUrl)) return { ok: false, reason: 'wrong_project' }
  if (typeof orderId !== 'string' || !UUID_PATTERN.test(orderId) || confirmation !== `DELETE_DTI_QA_ORDER:${orderId}`) {
    return { ok: false, reason: 'confirmation_required' }
  }
  if (!order || order.id !== orderId || order.owner_id !== null
    || typeof order.idempotency_key !== 'string' || !order.idempotency_key.startsWith(DTI_QA_SYNTHETIC_ORDER_PREFIX)
    || typeof order.customer_email !== 'string' || !order.customer_email.toLowerCase().endsWith(DTI_QA_SYNTHETIC_EMAIL_SUFFIX)
    || typeof order.adaptation_requested !== 'boolean'
    || typeof order.guest_access_token_hash !== 'string' || !/^[0-9a-f]{64}$/i.test(guestTokenHash ?? '')
    || order.guest_access_token_hash.toLowerCase() !== guestTokenHash.toLowerCase()) {
    return { ok: false, reason: 'not_synthetic_guest_order' }
  }
  if (!Array.isArray(paymentAttempts) || !Array.isArray(stripeIntents) || stripeIntents.length !== paymentAttempts.length) {
    return { ok: false, reason: 'invalid_payment_metadata' }
  }
  if (paymentAttempts.length === 0) {
    if (!CLEANUP_ORDER_STATUSES.has(order.status)
      || !['not_ready', 'unpaid', 'failed', 'cancelled'].includes(order.payment_status)) {
      return { ok: false, reason: 'not_synthetic_unpaid_order' }
    }
    return { ok: true }
  }

  const canceledAttempts = paymentAttempts.every((attempt) =>
    typeof attempt.stripe_payment_intent_id === 'string'
    && attempt.stripe_payment_intent_id.startsWith('pi_')
    && attempt.status === 'cancelled'
    && stripeIntents.some((intent) => intent?.id === attempt.stripe_payment_intent_id
      && intent.livemode === false && intent.status === 'canceled'))
  if (canceledAttempts && CLEANUP_ORDER_STATUSES.has(order.status)
    && ['not_ready', 'unpaid', 'failed', 'cancelled'].includes(order.payment_status)) return { ok: true }

  const fullyRefundedIntent = (attempt, intent) => {
    const charge = intent?.latest_charge
    return intent?.id === attempt.stripe_payment_intent_id
      && intent.livemode === false
      && intent.status === 'succeeded'
      && intent.amount_received === intent.amount
      && Number.isInteger(intent.amount) && intent.amount > 0
      && intent.amount === attempt.amount_cents
      && String(intent.currency).toLowerCase() === String(attempt.currency_code).toLowerCase()
      && attempt.status === 'succeeded'
      && charge && typeof charge === 'object'
      && charge.payment_intent === intent.id
      && charge.livemode === false
      && charge.refunded === true
      && charge.amount === intent.amount
      && charge.amount_refunded === intent.amount
      && String(charge.currency).toLowerCase() === String(intent.currency).toLowerCase()
  }
  const isExactRefundedGuestOrder = paymentAttempts.length === 1
    && order.status === 'paid_awaiting_technical_review'
    && order.payment_status === 'paid'
    && Number.isInteger(order.total_cents)
    && paymentAttempts[0].amount_cents === order.total_cents
    && String(paymentAttempts[0].currency_code).toLowerCase() === String(order.currency_code).toLowerCase()
    && fullyRefundedIntent(paymentAttempts[0], stripeIntents[0])
  if (isExactRefundedGuestOrder) return { ok: true }

  if (paymentAttempts.some((attempt) => attempt.status !== 'cancelled')) {
    return { ok: false, reason: 'stripe_test_intent_not_fully_refunded' }
  }
  if (paymentAttempts.some((attempt) => typeof attempt.stripe_payment_intent_id !== 'string'
    || !attempt.stripe_payment_intent_id.startsWith('pi_'))) {
    return { ok: false, reason: 'payment_attempt_not_cancelled' }
  }
  return { ok: false, reason: 'stripe_test_intent_not_cancelled' }
}
