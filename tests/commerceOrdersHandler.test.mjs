import assert from 'node:assert/strict'
import test from 'node:test'
import { createCommerceOrdersHandler } from '../supabase/functions/_shared/commerceOrdersHandler.mjs'

const origin = 'https://shop.example.test'
const recoveryKey = 'a'.repeat(64)
const guestToken = 'c'.repeat(64)
const idempotencyKey = '987c0e8a-b874-46e8-ace7-bd1f6c30e091'
const address = { line1: 'Carrer Exemple 1', city: 'Barcelona', province: 'Barcelona', postalCode: '08013', countryCode: 'ES' }
const stickerConfiguration = {
  quantity: '100', shape: 'square', widthCm: '8', heightCm: '8', finish: 'matte', additionalDesigns: '0', adaptation: 'none',
}

function requestBody(overrides = {}) {
  return {
    customer: { name: 'Cliente QA', email: 'cliente@example.invalid', phone: '+34 600 000 000' },
    billing: { type: 'personal', personName: 'Cliente QA', companyName: '', taxId: '', address },
    shippingMethod: 'standard',
    shippingAddress: address,
    items: [
      { lineId: 'line-dti', productId: 'dtf-metro', lineQuantity: 1, configuration: { meters: '1' } },
      { lineId: 'line-sticker', productId: 'pegatina-sin-laminar', lineQuantity: 1, configuration: stickerConfiguration },
    ],
    legal: { termsAccepted: true, privacyAcknowledged: true, termsVersion: 'qa-terms-v1', privacyNoticeVersion: 'qa-privacy-v1' },
    ...overrides,
  }
}

function createHandler(overrides = {}) {
  const calls = []
  const handler = createCommerceOrdersHandler({
    allowedOrigins: origin,
    orderCreationEnabled: true,
    termsVersion: 'qa-terms-v1',
    privacyNoticeVersion: 'qa-privacy-v1',
    guestTokenSecret: 'qa-only-secret-with-enough-length-32',
    getAuthenticatedUser: async () => null,
    createOrder: async (value) => {
      calls.push(value)
      return { orderId: '00000000-0000-4000-8000-000000000001', status: 'awaiting_artwork', idempotentReplay: false, totalCents: 6500, currency: 'EUR' }
    },
    hash: async () => 'b'.repeat(64),
    deriveGuestToken: async () => guestToken,
    ...overrides,
  })
  return { handler, calls }
}

async function post(handler, { body = requestBody(), originHeader = origin, recovery = recoveryKey, idem = idempotencyKey, authorization } = {}) {
  const headers = new Headers({ 'content-type': 'application/json' })
  if (originHeader) headers.set('origin', originHeader)
  if (recovery) headers.set('x-commerce-recovery-key', recovery)
  if (idem) headers.set('idempotency-key', idem)
  if (authorization) headers.set('authorization', authorization)
  return handler(new Request('https://qa.example.test/functions/v1/commerce-orders', {
    method: 'POST', headers, body: JSON.stringify(body),
  }))
}

test('Commerce order creates one unpaid mixed basket with a single 5 EUR shipment after pricing verification', async () => {
  const { handler, calls } = createHandler()
  const response = await post(handler)
  const payload = await response.json()
  assert.equal(response.status, 201)
  assert.equal(payload.paymentEligible, false)
  assert.equal(payload.paymentStatus, 'unpaid')
  assert.equal(payload.totalCents, 6500)
  assert.equal(payload.currency, 'EUR')
  assert.equal(calls.length, 1)
  assert.equal(calls[0].order.shippingCents, 500)
  assert.equal(calls[0].order.shippingMethod, 'standard')
  assert.equal(calls[0].lines.length, 2)
  assert.equal(calls[0].lines[0].productTotalCents + calls[0].lines[1].productTotalCents, 6000)
  assert.equal(calls[0].order.guestTokenHash, 'b'.repeat(64))
  assert.equal(payload.guestAccessToken, guestToken)
  assert.equal(JSON.stringify(payload).includes(recoveryKey), false)
})

test('Commerce order rejects origins outside the exact allowlist before persistence', async () => {
  const { handler, calls } = createHandler()
  const response = await post(handler, { originHeader: 'https://shop.example.test.attacker.invalid' })
  assert.equal(response.status, 403)
  assert.equal(calls.length, 0)
})

test('Commerce order answers exact-origin preflight without a forbidden 204 response body', async () => {
  const { handler } = createHandler()
  const response = await handler(new Request('https://qa.example.test/functions/v1/commerce-orders', {
    method: 'OPTIONS', headers: { origin },
  }))
  assert.equal(response.status, 204)
  assert.equal(response.headers.get('access-control-allow-origin'), origin)
  assert.equal(await response.text(), '')
})

test('Commerce order requires a guest bearer token and a stable idempotency key', async () => {
  const { handler, calls } = createHandler()
  assert.equal((await post(handler, { recovery: null })).status, 400)
  assert.equal((await post(handler, { idem: null })).status, 400)
  assert.equal(calls.length, 0)
})

test('Commerce order rejects customer supplied prices, unsupported delivery and incomplete legal acceptance', async () => {
  const { handler, calls } = createHandler()
  const forgedLine = requestBody()
  forgedLine.items[0].clientTotalCents = 1
  assert.equal((await post(handler, { body: forgedLine })).status, 400)
  assert.equal((await post(handler, { body: requestBody({ legal: { termsAccepted: true, privacyAcknowledged: false } }) })).status, 400)
  assert.equal((await post(handler, { body: requestBody({ shippingAddress: { ...address, postalCode: '07001' } }) })).status, 400)
  assert.equal(calls.length, 0)
})

test('Commerce order fails closed while approved legal document versions are not configured', async () => {
  const { handler, calls } = createHandler({ termsVersion: '', privacyNoticeVersion: '' })
  const response = await post(handler)
  assert.equal(response.status, 503)
  assert.deepEqual(await response.json(), { error: 'legal_configuration_required' })
  assert.equal(calls.length, 0)
})

test('Commerce order rejects acceptance against stale legal document versions before persistence', async () => {
  const { handler, calls } = createHandler()
  const response = await post(handler, {
    body: requestBody({ legal: { termsAccepted: true, privacyAcknowledged: true, termsVersion: 'qa-terms-old', privacyNoticeVersion: 'qa-privacy-v1' } }),
  })
  assert.equal(response.status, 409)
  assert.deepEqual(await response.json(), { error: 'legal_version_mismatch' })
  assert.equal(calls.length, 0)
})

test('Commerce order does not persist an adaptation quote or unpriced total', async () => {
  const { handler, calls } = createHandler()
  const response = await post(handler, {
    body: requestBody({ items: [{ lineId: 'line-dti', productId: 'dtf-metro', lineQuantity: 1, configuration: { meters: '1', adaptationRequested: true } }] }),
  })
  assert.equal(response.status, 422)
  assert.equal(calls.length, 0)
})

test('Commerce order authenticates the owner and does not accept a guest token at the same time', async () => {
  const { handler, calls } = createHandler({ getAuthenticatedUser: async (request) => request.headers.get('authorization') ? '00000000-0000-4000-8000-000000000002' : null })
  assert.equal((await post(handler, { authorization: 'Bearer valid', recovery: null })).status, 201)
  assert.equal(calls[0].order.ownerId, '00000000-0000-4000-8000-000000000002')
  assert.equal((await post(handler, { authorization: 'Bearer valid', recovery: recoveryKey })).status, 400)
})

test('Commerce order maps an idempotency conflict to HTTP 409 without leaking server detail', async () => {
  const { handler } = createHandler({ createOrder: async () => { throw new Error('idempotency_conflict') } })
  const response = await post(handler)
  assert.equal(response.status, 409)
  assert.deepEqual(await response.json(), { error: 'idempotency_conflict' })
})

test('Commerce order returns the same non-paid state for an idempotent retry', async () => {
  let callCount = 0
  const { handler, calls } = createHandler({
    createOrder: async (value) => {
      calls.push(value)
      callCount += 1
      return { orderId: '00000000-0000-4000-8000-000000000003', status: 'awaiting_artwork', idempotentReplay: callCount > 1, totalCents: 6500, currency: 'EUR' }
    },
  })
  const first = await post(handler)
  const firstPayload = await first.json()
  const retry = await post(handler)
  const retryPayload = await retry.json()
  assert.equal(first.status, 201)
  assert.equal(firstPayload.idempotentReplay, false)
  assert.equal(retry.status, 200)
  assert.equal(retryPayload.idempotentReplay, true)
  assert.equal(retryPayload.orderId, firstPayload.orderId)
  assert.equal(calls.length, 2)
})

test('Commerce guest HMAC token is stable for retry and changed request content conflicts', async () => {
  const orders = new Map()
  let nextId = 0
  const digest = async (value) => {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
    return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, '0')).join('')
  }
  const handler = createCommerceOrdersHandler({
    allowedOrigins: origin,
    orderCreationEnabled: true,
    termsVersion: 'qa-terms-v1',
    privacyNoticeVersion: 'qa-privacy-v1',
    guestTokenSecret: 'qa-only-secret-with-enough-length-32',
    getAuthenticatedUser: async () => null,
    hash: digest,
    createOrder: async ({ order }) => {
      const current = orders.get(order.idempotencyKey)
      if (current) {
        if (current.requestHash !== order.requestHash || current.guestTokenHash !== order.guestTokenHash) throw new Error('idempotency_conflict')
        return { ...current, idempotentReplay: true }
      }
      const saved = {
        orderId: `00000000-0000-4000-8000-${String(++nextId).padStart(12, '0')}`,
        status: 'awaiting_artwork', totalCents: order.totalCents, currency: order.currency,
        requestHash: order.requestHash, guestTokenHash: order.guestTokenHash,
      }
      orders.set(order.idempotencyKey, saved)
      return { ...saved, idempotentReplay: false }
    },
  })
  const first = await post(handler)
  const firstPayload = await first.json()
  const retry = await post(handler)
  const retryPayload = await retry.json()
  assert.equal(first.status, 201)
  assert.equal(retry.status, 200)
  assert.equal(retryPayload.guestAccessToken, firstPayload.guestAccessToken)
  assert.equal(retryPayload.orderId, firstPayload.orderId)
  const changedBody = requestBody({ customer: { name: 'Otro cliente QA', email: 'cliente@example.invalid', phone: '+34 600 000 000' } })
  const changed = await post(handler, { body: changedBody })
  assert.equal(changed.status, 409)
})

test('Commerce order blocks DTI lengths with a manual production timeline', async () => {
  const { handler, calls } = createHandler()
  const response = await post(handler, {
    body: requestBody({
      shippingMethod: 'pickup',
      shippingAddress: null,
      items: [{ lineId: 'line-dti-long', productId: 'dtf-metro', lineQuantity: 1, configuration: { meters: '11' } }],
    }),
  })
  assert.equal(response.status, 422)
  assert.equal(calls.length, 0)
})

test('Commerce guest checkout remains unavailable until its dedicated token secret is configured', async () => {
  const { handler, calls } = createHandler({ guestTokenSecret: '' })
  const response = await post(handler)
  assert.equal(response.status, 503)
  assert.deepEqual(await response.json(), { error: 'guest_access_not_configured' })
  assert.equal(calls.length, 0)
})

test('Commerce order creation stays disabled unless the environment explicitly enables it', async () => {
  const { handler, calls } = createHandler({ orderCreationEnabled: false })
  const response = await post(handler)
  assert.equal(response.status, 503)
  assert.deepEqual(await response.json(), { error: 'order_creation_disabled' })
  assert.equal(calls.length, 0)
})
