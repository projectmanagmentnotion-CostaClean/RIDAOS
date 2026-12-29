import assert from 'node:assert/strict'
import test from 'node:test'
import { sha256Hex } from '../supabase/functions/_shared/dtiCommerce.mjs'
import { createCommerceArtworkAccessHandler } from '../supabase/functions/_shared/commerceArtworkAccessHandler.mjs'

const origin = 'https://shop.example.test'
const orderId = '00000000-0000-4000-8000-000000000001'
const lineId = '00000000-0000-4000-8000-000000000002'
const versionId = '00000000-0000-4000-8000-000000000003'
const otherOrderId = '00000000-0000-4000-8000-000000000004'
const userId = '00000000-0000-4000-8000-000000000099'
const guestToken = 'c'.repeat(64)
const storagePath = `commerce/${orderId}/${lineId}/${'0'.repeat(36)}/${'a'.repeat(64)}`

async function createHarness(overrides = {}) {
  const calls = []
  const order = { id: orderId, owner_id: null, guest_token_hash: await sha256Hex(guestToken) }
  const version = { id: versionId, order_line_id: lineId, bucket_id: 'dti-artwork', storage_path: storagePath, format: 'PNG', version_number: 1 }
  const handler = createCommerceArtworkAccessHandler({
    allowedOrigins: origin,
    accessEnabled: true,
    guestTokenSecret: 'qa-only-test-secret-'.padEnd(32, 'x'),
    getAuthenticatedUser: async () => null,
    getOrder: async (id) => id === orderId ? order : null,
    getArtworkVersion: async (id) => id === versionId ? version : null,
    getLine: async (id) => id === lineId ? { id, order_id: orderId } : null,
    createSignedUrl: async (input) => {
      calls.push(input)
      return { signedUrl: `https://qa.example.test/storage/v1/object/sign/dti-artwork/${encodeURIComponent(input.storagePath)}?token=ephemeral` }
    },
    ...overrides,
  })
  return { handler, calls, order, version }
}

async function get(handler, { order = orderId, version = versionId, token = guestToken, originHeader = origin, authorization } = {}) {
  const headers = new Headers()
  if (originHeader) headers.set('origin', originHeader)
  if (token) headers.set('x-commerce-order-token', token)
  if (authorization) headers.set('authorization', authorization)
  return handler(new Request(`https://qa.example.test/functions/v1/commerce-artwork-access?orderId=${order}&versionId=${version}`, { method: 'GET', headers }))
}

test('owned guest receives only a short-lived URL for its own private artwork version', async () => {
  const { handler, calls } = await createHarness()
  const response = await get(handler)
  const payload = await response.json()
  assert.equal(response.status, 200)
  assert.equal(payload.expiresIn, 45)
  assert.match(payload.signedUrl, /^https:\/\/qa\.example\.test\/storage\/v1\/object\/sign\/dti-artwork\//)
  assert.deepEqual(Object.keys(payload).sort(), ['downloadName', 'expiresIn', 'signedUrl'])
  assert.equal(payload.downloadName, 'ridaos-arte-v1.png')
  assert.deepEqual(calls, [{ bucketId: 'dti-artwork', storagePath, expiresIn: 45, downloadName: 'ridaos-arte-v1.png' }])
})

test('verified account ownership authorizes access without a guest credential', async () => {
  const ownedOrder = { id: orderId, owner_id: userId, guest_token_hash: null }
  const { handler, calls } = await createHarness({
    getAuthenticatedUser: async () => userId,
    getOrder: async () => ownedOrder,
  })
  const response = await get(handler, { token: null, authorization: `Bearer ${'s'.repeat(30)}` })
  assert.equal(response.status, 200)
  assert.equal(calls.length, 1)
})

test('foreign orders, foreign versions, malformed storage metadata and bad tokens cannot mint URLs', async () => {
  const foreign = await createHarness({ getOrder: async () => ({ id: otherOrderId, owner_id: null, guest_token_hash: await sha256Hex(guestToken) }) })
  assert.equal((await get(foreign.handler)).status, 404)
  assert.equal(foreign.calls.length, 0)

  const foreignVersion = await createHarness({ getLine: async () => ({ id: lineId, order_id: otherOrderId }) })
  assert.equal((await get(foreignVersion.handler)).status, 404)
  assert.equal(foreignVersion.calls.length, 0)

  const badPath = await createHarness({ getArtworkVersion: async () => ({ id: versionId, order_line_id: lineId, bucket_id: 'dti-artwork', storage_path: 'public/leak.png', format: 'PNG' }) })
  assert.equal((await get(badPath.handler)).status, 404)
  assert.equal(badPath.calls.length, 0)

  const badToken = await createHarness()
  assert.equal((await get(badToken.handler, { token: 'd'.repeat(64) })).status, 404)
  assert.equal(badToken.calls.length, 0)
})

test('access is disabled by default, enforces exact CORS, and keeps OPTIONS bodyless', async () => {
  const { handler } = await createHarness({ accessEnabled: false })
  assert.equal((await get(handler)).status, 503)
  const wrongOrigin = await get(handler, { originHeader: 'https://shop.example.test.attacker.invalid' })
  assert.equal(wrongOrigin.status, 403)
  const preflight = await handler(new Request('https://qa.example.test/functions/v1/commerce-artwork-access', {
    method: 'OPTIONS', headers: { origin },
  }))
  assert.equal(preflight.status, 204)
  assert.equal(await preflight.text(), '')
})

test('version lookup rejects request extras and never returns Storage paths', async () => {
  const { handler, calls } = await createHarness()
  const malformed = new Request(`https://qa.example.test/functions/v1/commerce-artwork-access?orderId=${orderId}&versionId=${versionId}&path=secret`, {
    method: 'GET', headers: { origin, 'x-commerce-order-token': guestToken },
  })
  assert.equal((await handler(malformed)).status, 400)
  const response = await get(handler)
  const serialized = await response.text()
  assert.equal(serialized.includes('storagePath'), false)
  assert.equal(calls.length, 1)
})
