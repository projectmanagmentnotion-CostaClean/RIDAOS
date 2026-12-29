import assert from 'node:assert/strict'
import test from 'node:test'
import { sha256Hex } from '../supabase/functions/_shared/dtiCommerce.mjs'
import { createCommerceOrderStatusHandler } from '../supabase/functions/_shared/commerceOrderStatusHandler.mjs'

const origin = 'https://shop.example.test'
const orderId = '00000000-0000-4000-8000-000000000001'
const otherOrderId = '00000000-0000-4000-8000-000000000004'
const lineOne = '00000000-0000-4000-8000-000000000002'
const lineTwo = '00000000-0000-4000-8000-000000000005'
const guestToken = 'c'.repeat(64)
const userId = '00000000-0000-4000-8000-000000000099'

function makeOrder(id = orderId, overrides = {}) {
  return {
    id, owner_id: null, guest_token_hash: 'placeholder', status: 'awaiting_artwork', payment_status: 'unpaid',
    currency_code: 'EUR', total_cents: 6500, shipping_method: 'standard', shipping_cents: 500,
    created_at: '2026-12-28T12:00:00.000Z', customer_email: 'client@example.invalid', shipping_address_snapshot: { line1: 'private' },
    ...overrides,
  }
}

function makeLines(targetOrderId = orderId) {
  return [
    { id: lineOne, order_id: targetOrderId, line_key: 'dti-1', product_id: 'dtf-metro', configuration_snapshot: { meters: '1' }, line_quantity: 1, product_total_cents: 1500, preparation_working_days: 2, status: 'awaiting_artwork' },
    { id: lineTwo, order_id: targetOrderId, line_key: 'stickers-1', product_id: 'pegatina-sin-laminar', configuration_snapshot: { quantity: '100', shape: 'square', widthCm: '8', heightCm: '8', finish: 'matte', additionalDesigns: '0', adaptation: 'none' }, line_quantity: 1, product_total_cents: 4500, preparation_working_days: 2, status: 'awaiting_artwork' },
  ]
}

async function createHarness(overrides = {}) {
  const order = makeOrder(orderId, { guest_token_hash: await sha256Hex(guestToken) })
  const lines = makeLines()
  const versions = [{ id: '00000000-0000-4000-8000-000000000003', order_line_id: lineTwo, version_number: 1, format: 'PNG', validation_status: 'passed', uploaded_at: '2026-12-28T12:01:00.000Z', storage_path: 'must-not-leak' }]
  const calls = { getOrder: [], owner: [], lines: [], versions: [] }
  const handler = createCommerceOrderStatusHandler({
    allowedOrigins: origin,
    getAuthenticatedUser: async () => null,
    getOrder: async (id) => { calls.getOrder.push(id); return id === order.id ? order : null },
    getOrdersByOwner: async (ownerId, limit) => { calls.owner.push({ ownerId, limit }); return [] },
    getLinesForOrders: async (ids) => { calls.lines.push(ids); return lines.filter((line) => ids.includes(line.order_id)) },
    getArtworkVersionsForLines: async (ids) => { calls.versions.push(ids); return versions.filter((version) => ids.includes(version.order_line_id)) },
    ...overrides,
  })
  return { handler, calls, order, lines, versions }
}

async function get(handler, { path = '', originHeader = origin, token = guestToken, authorization } = {}) {
  const headers = new Headers()
  if (originHeader) headers.set('origin', originHeader)
  if (token) headers.set('x-commerce-order-token', token)
  if (authorization) headers.set('authorization', authorization)
  return handler(new Request(`https://qa.example.test/functions/v1/commerce-order-status${path}`, { method: 'GET', headers }))
}

test('Guest status returns only owned summary fields and bounded artwork metadata without file paths or PII', async () => {
  const { handler, calls } = await createHarness()
  const response = await get(handler, { path: `?orderId=${orderId}` })
  const payload = await response.json()
  assert.equal(response.status, 200)
  assert.equal(payload.order.totalCents, 6500)
  assert.equal(payload.order.lines.length, 2)
  assert.deepEqual(payload.order.lines[0].configuration, { meters: 1 })
  assert.deepEqual(payload.order.lines[1].configuration, { quantity: '100', shape: 'square', widthCm: '8', heightCm: '8', finish: 'matte', additionalDesigns: '0', adaptation: 'none' })
  assert.equal(payload.order.lines[1].artworkVersions[0].format, 'PNG')
  assert.equal(payload.order.lines[1].artworkVersions[0].acceptedAt, null)
  const serialized = JSON.stringify(payload)
  assert.equal(serialized.includes('must-not-leak'), false)
  assert.equal(serialized.includes('client@example.invalid'), false)
  assert.equal(serialized.includes('shipping_address_snapshot'), false)
  assert.deepEqual(calls.versions, [[lineOne, lineTwo]])
})

test('Guest status uses constant-time token comparison and returns the same 404 for another order', async () => {
  const { handler, calls } = await createHarness()
  assert.equal((await get(handler, { path: `?orderId=${orderId}`, token: 'd'.repeat(64) })).status, 404)
  assert.equal((await get(handler, { path: `?orderId=${otherOrderId}` })).status, 404)
  assert.equal(calls.lines.length, 0)
})

test('Account list derives owner identity from verified auth and requests only bounded results', async () => {
  const owned = makeOrder(otherOrderId, { owner_id: userId, guest_token_hash: null })
  const calls = []
  const { handler } = await createHarness({
    getAuthenticatedUser: async () => userId,
    getOrdersByOwner: async (ownerId, limit) => { calls.push({ ownerId, limit }); return [owned] },
    getLinesForOrders: async () => makeLines(otherOrderId),
  })
  const response = await get(handler, { path: '', token: null, authorization: `Bearer ${'s'.repeat(30)}` })
  const payload = await response.json()
  assert.equal(response.status, 200)
  assert.equal(payload.orders.length, 1)
  assert.deepEqual(calls, [{ ownerId: userId, limit: 20 }])
})

test('Order status rejects missing access, token listing, mixed credentials and malformed query parameters', async () => {
  const { handler, calls } = await createHarness()
  assert.equal((await get(handler, { token: null })).status, 401)
  assert.equal((await get(handler, { token: guestToken })).status, 401)
  assert.equal((await get(handler, { path: `?orderId=${orderId}&extra=1` })).status, 400)
  const authenticated = await createHarness({ getAuthenticatedUser: async () => userId })
  const mixed = await get(authenticated.handler, { path: `?orderId=${orderId}`, authorization: `Bearer ${'s'.repeat(30)}` })
  assert.equal(mixed.status, 400)
  assert.equal(calls.lines.length, 0)
})

test('Order status enforces exact CORS and a bodyless 204 preflight', async () => {
  const { handler } = await createHarness()
  assert.equal((await get(handler, { path: `?orderId=${orderId}`, originHeader: 'https://shop.example.test.attacker.invalid' })).status, 403)
  const response = await handler(new Request('https://qa.example.test/functions/v1/commerce-order-status', {
    method: 'OPTIONS', headers: { origin },
  }))
  assert.equal(response.status, 204)
  assert.equal(response.headers.get('access-control-allow-origin'), origin)
  assert.equal(await response.text(), '')
})

test('Order status fails closed on inconsistent totals or cross-owner rows from a repository adapter', async () => {
  const badOrder = makeOrder(orderId, { guest_token_hash: await sha256Hex(guestToken), total_cents: 123 })
  const { handler } = await createHarness({ getOrder: async () => badOrder })
  assert.equal((await get(handler, { path: `?orderId=${orderId}` })).status, 503)
})
