import { calculateCommerceCartPricing } from './commerceCartPricing.mjs'
import { dtiCorsHeaders } from './dtiCommerce.mjs'

const MAX_BODY_BYTES = 32 * 1024
const PRODUCT_IDS = new Set(['dtf-metro', 'pegatina-sin-laminar'])
const jsonHeaders = Object.freeze({
  'content-type': 'application/json',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
})

function reply(status, body, corsHeaders) {
  return new Response(status === 204 ? null : JSON.stringify(body), { status, headers: { ...jsonHeaders, ...Object.fromEntries(corsHeaders) } })
}

async function readBoundedJsonBody(request) {
  if (!request.body) throw new SyntaxError('Request body is empty')
  const reader = request.body.getReader()
  const chunks = []
  let totalBytes = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      totalBytes += value.byteLength
      if (totalBytes > MAX_BODY_BYTES) {
        await reader.cancel()
        return { tooLarge: true }
      }
      chunks.push(value)
    }
  } finally {
    reader.releaseLock()
  }
  const bytes = new Uint8Array(totalBytes)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.byteLength
  }
  return { body: new TextDecoder().decode(bytes) }
}

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function hasOnlyKeys(value, allowed) {
  return isRecord(value) && Object.keys(value).every((key) => allowed.has(key))
}

function normalizeText(value, maxLength) {
  if (typeof value !== 'string') return ''
  const normalized = value.trim()
  if (normalized.length > maxLength) throw new TypeError('invalid_text')
  return normalized
}

function normalizeEmail(value) {
  const email = normalizeText(value, 254).toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new TypeError('invalid_customer')
  return email
}

function normalizeAddress(value, { requirePeninsular = false } = {}) {
  if (!hasOnlyKeys(value, new Set(['line1', 'city', 'province', 'postalCode', 'countryCode']))) throw new TypeError('invalid_address')
  const address = {
    line1: normalizeText(value.line1, 200),
    city: normalizeText(value.city, 120),
    province: normalizeText(value.province, 120),
    postalCode: normalizeText(value.postalCode, 12).toUpperCase(),
    countryCode: typeof value.countryCode === 'string' ? value.countryCode.trim().toUpperCase() : '',
  }
  if (!address.line1 || !address.city || !address.province || !/^[A-Z]{2}$/.test(address.countryCode)) throw new TypeError('invalid_address')
  if (requirePeninsular) {
    const postalPrefix = Number(address.postalCode.slice(0, 2))
    const excludedPrefixes = new Set(['07', '35', '38', '51', '52'])
    if (address.countryCode !== 'ES' || !/^\d{5}$/.test(address.postalCode) || postalPrefix < 1 || postalPrefix > 50
      || excludedPrefixes.has(address.postalCode.slice(0, 2))) {
      throw new TypeError('shipping_region_not_supported')
    }
  }
  return address
}

function normalizeOrderRequest(input, { termsVersion, privacyNoticeVersion }) {
  if (!hasOnlyKeys(input, new Set(['customer', 'billing', 'shippingMethod', 'shippingAddress', 'items', 'legal']))) {
    throw new TypeError('invalid_request')
  }
  if (!isRecord(input.customer) || !hasOnlyKeys(input.customer, new Set(['name', 'email', 'phone']))) throw new TypeError('invalid_customer')
  const customer = {
    name: normalizeText(input.customer.name, 160),
    email: normalizeEmail(input.customer.email),
    phone: normalizeText(input.customer.phone, 40),
  }
  if (!customer.name || !customer.phone) throw new TypeError('invalid_customer')

  if (!isRecord(input.billing) || !hasOnlyKeys(input.billing, new Set(['type', 'personName', 'companyName', 'taxId', 'address']))) {
    throw new TypeError('invalid_billing')
  }
  if (!['personal', 'business'].includes(input.billing.type)) throw new TypeError('invalid_billing')
  const billingAddress = normalizeAddress(input.billing.address)
  const billing = {
    type: input.billing.type,
    personName: normalizeText(input.billing.personName, 160),
    companyName: normalizeText(input.billing.companyName, 200),
    taxId: normalizeText(input.billing.taxId, 40),
    address: billingAddress,
  }
  if (billing.type === 'personal' && !billing.personName) throw new TypeError('invalid_billing')
  if (billing.type === 'business' && (!billing.companyName || !billing.taxId)) throw new TypeError('invalid_billing')

  if (!['pickup', 'standard'].includes(input.shippingMethod)) throw new TypeError('invalid_shipping')
  const shippingAddress = input.shippingMethod === 'standard'
    ? normalizeAddress(input.shippingAddress, { requirePeninsular: true })
    : null
  if (input.shippingMethod === 'pickup' && input.shippingAddress !== null) throw new TypeError('invalid_shipping')

  if (!Array.isArray(input.items) || input.items.length < 1 || input.items.length > 20) throw new TypeError('invalid_cart')
  const lineIds = new Set()
  const items = input.items.map((item) => {
    if (!hasOnlyKeys(item, new Set(['lineId', 'lineQuantity', 'productId', 'configuration']))) throw new TypeError('invalid_cart')
    if (typeof item.lineId !== 'string' || item.lineId.length < 1 || item.lineId.length > 120
      || item.lineId.trim() !== item.lineId || lineIds.has(item.lineId)) throw new TypeError('invalid_cart')
    if (!Number.isSafeInteger(item.lineQuantity) || item.lineQuantity < 1 || item.lineQuantity > 10_000
      || !PRODUCT_IDS.has(item.productId) || !isRecord(item.configuration)) throw new TypeError('invalid_cart')
    lineIds.add(item.lineId)
    return item
  })

  if (!isRecord(input.legal) || !hasOnlyKeys(input.legal, new Set(['termsAccepted', 'privacyAcknowledged', 'termsVersion', 'privacyNoticeVersion']))) throw new TypeError('legal_acceptance_required')
  if (input.legal.termsAccepted !== true || input.legal.privacyAcknowledged !== true) throw new TypeError('legal_acceptance_required')
  if (typeof termsVersion !== 'string' || !termsVersion.trim() || typeof privacyNoticeVersion !== 'string' || !privacyNoticeVersion.trim()) {
    throw new Error('legal_configuration_required')
  }
  if (input.legal.termsVersion !== termsVersion.trim() || input.legal.privacyNoticeVersion !== privacyNoticeVersion.trim()) {
    throw new Error('legal_version_mismatch')
  }

  return {
    customer,
    billing,
    shippingMethod: input.shippingMethod,
    shippingAddress,
    items,
    termsVersion: termsVersion.trim(),
    privacyNoticeVersion: privacyNoticeVersion.trim(),
  }
}

function stableJson(value) {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(',')}]`
  if (isRecord(value)) return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${stableJson(value[key])}`).join(',')}}`
  return JSON.stringify(value)
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function validateIdempotencyKey(value) {
  return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
}

function validateGuestToken(value) {
  return typeof value === 'string' && /^[0-9a-f]{64}$/i.test(value)
}

async function deriveGuestOrderToken(secret, idempotencyKey, recoveryKey) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const bytes = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`commerce-order:${idempotencyKey}:recovery:${recoveryKey}`))
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function validatePricing(pricing, request) {
  if (!pricing || pricing.paymentEligible !== false || pricing.currency !== 'EUR' || pricing.vatIncluded !== true
    || pricing.shippingQuoteRequired || pricing.quoteRequired || !pricing.finalTotalKnown
    || !Number.isSafeInteger(pricing.productSubtotalCents) || !Number.isSafeInteger(pricing.shippingCents)
    || !Number.isSafeInteger(pricing.totalCents) || pricing.productSubtotalCents > 2_147_483_647 || pricing.totalCents > 2_147_483_647
    || pricing.totalCents !== pricing.productSubtotalCents + pricing.shippingCents
    || pricing.shippingCents !== (request.shippingMethod === 'standard' ? 500 : 0)
    || !Array.isArray(pricing.lines) || pricing.lines.length !== request.items.length) {
    throw new TypeError('pricing_not_orderable')
  }
  const requestLines = new Map(request.items.map((item) => [item.lineId, item]))
  const lines = pricing.lines.map((line) => {
    const item = requestLines.get(line.lineId)
    if (!item || line.productId !== item.productId || line.lineQuantity !== item.lineQuantity
      || line.quoteRequired !== false || line.finalTotalKnown !== true
        || line.requiresManualTimeline !== false
      || !Number.isSafeInteger(line.unitProductTotalCents) || line.unitProductTotalCents < 1 || line.unitProductTotalCents > 2_147_483_647
      || !Number.isSafeInteger(line.productTotalCents) || line.productTotalCents > 2_147_483_647
      || line.productTotalCents !== line.unitProductTotalCents * line.lineQuantity
        || !Number.isSafeInteger(line.preparationWorkingDays) || line.preparationWorkingDays < 1) {
      throw new TypeError('pricing_not_orderable')
    }
    requestLines.delete(line.lineId)
    return {
      lineId: item.lineId,
      productId: item.productId,
      configuration: item.configuration,
      lineQuantity: item.lineQuantity,
      unitProductTotalCents: line.unitProductTotalCents,
      productTotalCents: line.productTotalCents,
      preparationWorkingDays: line.preparationWorkingDays,
    }
  })
  if (requestLines.size || lines.reduce((sum, line) => sum + line.productTotalCents, 0) !== pricing.productSubtotalCents) {
    throw new TypeError('pricing_not_orderable')
  }
  return lines
}

/** Creates an unpaid pending-artwork order only. It never creates or confirms a payment. */
export function createCommerceOrdersHandler({
  allowedOrigins,
  orderCreationEnabled = false,
  termsVersion,
  privacyNoticeVersion,
  guestTokenSecret,
  getAuthenticatedUser,
  createOrder,
  priceCart = calculateCommerceCartPricing,
  hash = sha256Hex,
  deriveGuestToken = deriveGuestOrderToken,
  now = () => new Date().toISOString(),
}) {
  if (typeof getAuthenticatedUser !== 'function' || typeof createOrder !== 'function') throw new TypeError('Commerce order dependencies are unavailable')

  return async function handleCommerceOrders(request) {
    const cors = dtiCorsHeaders(request, allowedOrigins, 'authorization, apikey, content-type, idempotency-key, x-commerce-recovery-key', 'POST, OPTIONS')
    const origin = request.headers.get('origin') ?? ''
    if (!origin || !cors.has('access-control-allow-origin')) return reply(403, { error: 'origin_not_allowed' }, cors)
    if (request.method === 'OPTIONS') return reply(204, {}, cors)
    if (request.method !== 'POST') return reply(405, { error: 'method_not_allowed' }, cors)
    if (orderCreationEnabled !== true) return reply(503, { error: 'order_creation_disabled' }, cors)

    const rawIdempotencyKey = request.headers.get('idempotency-key')
    if (!validateIdempotencyKey(rawIdempotencyKey)) return reply(400, { error: 'invalid_idempotency_key' }, cors)
    const idempotencyKey = rawIdempotencyKey.toLowerCase()
    let ownerId = null
    try {
      ownerId = await getAuthenticatedUser(request)
    } catch {
      return reply(401, { error: 'invalid_authentication' }, cors)
    }
    const rawRecoveryKey = request.headers.get('x-commerce-recovery-key')
    if (ownerId && rawRecoveryKey) return reply(400, { error: 'invalid_order_access' }, cors)
    if (!ownerId && !validateGuestToken(rawRecoveryKey)) return reply(400, { error: 'guest_recovery_key_required' }, cors)
    const recoveryKey = ownerId ? null : rawRecoveryKey.toLowerCase()
    if (!ownerId && (typeof guestTokenSecret !== 'string' || guestTokenSecret.length < 32)) {
      return reply(503, { error: 'guest_access_not_configured' }, cors)
    }

    const contentLength = Number(request.headers.get('content-length') ?? '0')
    if (contentLength > MAX_BODY_BYTES) return reply(413, { error: 'request_too_large' }, cors)

    let input
    try {
      const bounded = await readBoundedJsonBody(request)
      if (bounded.tooLarge) return reply(413, { error: 'request_too_large' }, cors)
      input = JSON.parse(bounded.body)
    } catch {
      return reply(400, { error: 'invalid_request' }, cors)
    }

    try {
      const normalized = normalizeOrderRequest(input, { termsVersion, privacyNoticeVersion })
      const pricing = priceCart({ items: normalized.items, shippingMethod: normalized.shippingMethod })
      const pricedLines = validatePricing(pricing, normalized)
      const guestToken = ownerId ? null : await deriveGuestToken(guestTokenSecret, idempotencyKey, recoveryKey)
      if (!ownerId && !validateGuestToken(guestToken)) throw new Error('guest_access_not_configured')
      const guestTokenHash = ownerId ? null : await hash(guestToken)
      const requestHash = await hash(stableJson({
        normalized,
        ownerId,
        guestTokenHash,
        priceSnapshot: {
          currency: pricing.currency,
          productSubtotalCents: pricing.productSubtotalCents,
          shippingCents: pricing.shippingCents,
          totalCents: pricing.totalCents,
          lines: pricedLines,
        },
      }))
      const storedOrder = {
        idempotencyKey,
        requestHash,
        ownerId,
        guestTokenHash,
        customer: normalized.customer,
        billing: normalized.billing,
        shippingMethod: normalized.shippingMethod,
        shippingAddress: normalized.shippingAddress,
        currency: pricing.currency,
        productSubtotalCents: pricing.productSubtotalCents,
        shippingCents: pricing.shippingCents,
        totalCents: pricing.totalCents,
        termsVersion: normalized.termsVersion,
        privacyNoticeVersion: normalized.privacyNoticeVersion,
        legalAcceptedAt: now(),
      }
      const result = await createOrder({ order: storedOrder, lines: pricedLines })
      if (!result || typeof result.orderId !== 'string' || typeof result.status !== 'string'
        || !Number.isSafeInteger(result.totalCents) || result.totalCents < 0 || result.currency !== 'EUR') {
        throw new Error('order_persistence_failed')
      }
      return reply(result.idempotentReplay === true ? 200 : 201, {
        orderId: result.orderId,
        status: result.status,
        paymentStatus: 'unpaid',
        totalCents: result.totalCents,
        currency: result.currency,
        paymentEligible: false,
        idempotentReplay: result.idempotentReplay === true,
        ...(guestToken ? { guestAccessToken: guestToken } : {}),
      }, cors)
    } catch (error) {
      if (error?.message === 'legal_configuration_required') return reply(503, { error: 'legal_configuration_required' }, cors)
      if (error?.message === 'legal_version_mismatch') return reply(409, { error: 'legal_version_mismatch' }, cors)
      if (error?.message === 'guest_access_not_configured') return reply(503, { error: 'guest_access_not_configured' }, cors)
      if (error?.message === 'pricing_not_orderable') return reply(422, { error: 'quote_or_shipping_confirmation_required' }, cors)
      if (error?.message === 'idempotency_conflict') return reply(409, { error: 'idempotency_conflict' }, cors)
      if (error instanceof TypeError || error instanceof RangeError) return reply(400, { error: error.message }, cors)
      return reply(503, { error: 'order_unavailable' }, cors)
    }
  }
}
