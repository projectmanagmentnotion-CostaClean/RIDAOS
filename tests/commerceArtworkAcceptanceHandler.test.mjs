import assert from 'node:assert/strict'
import test from 'node:test'
import { sha256Hex } from '../supabase/functions/_shared/dtiCommerce.mjs'
import { createCommerceArtworkAcceptanceHandler } from '../supabase/functions/_shared/commerceArtworkAcceptanceHandler.mjs'

const origin = 'https://shop.example.test'
const orderId = '00000000-0000-4000-8000-000000000001'
const lineId = '00000000-0000-4000-8000-000000000002'
const versionId = '00000000-0000-4000-8000-000000000003'
const otherOrderId = '00000000-0000-4000-8000-000000000004'
const userId = '00000000-0000-4000-8000-000000000099'
const guestToken = 'c'.repeat(64)
const idempotencyKey = versionId

async function createHarness(overrides = {}) {
  const acceptances = []
  const order = { id: orderId, owner_id: null, guest_token_hash: await sha256Hex(guestToken), status: 'awaiting_review', payment_status: 'unpaid' }
  const version = { id: versionId, order_line_id: lineId, validation_status: 'manual_review' }
  const line = { id: lineId, order_id: orderId, status: 'awaiting_review' }
  const handler = createCommerceArtworkAcceptanceHandler({
    allowedOrigins: origin,
    acceptanceEnabled: true,
    guestTokenSecret: 'qa-only-test-secret-'.padEnd(32, 'x'),
    getAuthenticatedUser: async () => null,
    getOrder: async (id) => id === orderId ? order : null,
    getArtworkVersion: async (id) => id === versionId ? version : null,
    getLine: async (id) => id === lineId ? line : null,
    getAcceptanceByVersion: async (id) => acceptances.find((row) => row.artwork_version_id === id) ?? null,
    getAcceptanceByIdempotencyKey: async (key) => acceptances.find((row) => row.idempotency_key === key) ?? null,
    createAcceptance: async (input) => {
      const row = { artwork_version_id: input.versionId, idempotency_key: input.idempotencyKey, accepted_at: '2026-12-29T12:00:00.000Z' }
      acceptances.push(row)
      return row
    },
    ...overrides,
  })
  return { handler, acceptances, order, version, line }
}

function post(handler, { order = orderId, version = versionId, key = idempotencyKey, token = guestToken, originHeader = origin, authorization, statement = 'reference-approval-v1' } = {}) {
  const headers = new Headers({ 'content-type': 'application/json', 'idempotency-key': key })
  if (originHeader) headers.set('origin', originHeader)
  if (token) headers.set('x-commerce-order-token', token)
  if (authorization) headers.set('authorization', authorization)
  return handler(new Request('https://qa.example.test/functions/v1/commerce-artwork-accept', {
    method: 'POST', headers, body: JSON.stringify({ orderId: order, versionId: version, acceptanceStatementVersion: statement }),
  }))
}

test('owned guest can accept one exact version; replay is idempotent and status remains unchanged', async () => {
  const { handler, acceptances, order } = await createHarness()
  const first = await post(handler)
  const firstPayload = await first.json()
  assert.equal(first.status, 201)
  assert.equal(firstPayload.versionId, versionId)
  assert.equal(firstPayload.idempotentReplay, false)
  assert.equal(acceptances.length, 1)
  assert.equal(order.status, 'awaiting_review')
  assert.equal(order.payment_status, 'unpaid')
  const replay = await post(handler)
  assert.equal(replay.status, 200)
  assert.equal((await replay.json()).idempotentReplay, true)
  assert.equal(acceptances.length, 1)
})

test('verified account ownership works and foreign orders or versions fail closed', async () => {
  const account = await createHarness({
    getAuthenticatedUser: async () => userId,
    getOrder: async () => ({ id: orderId, owner_id: userId, guest_token_hash: null, status: 'awaiting_artwork', payment_status: 'unpaid' }),
  })
  assert.equal((await post(account.handler, { token: null, authorization: `Bearer ${'s'.repeat(30)}` })).status, 201)

  const foreign = await createHarness({ getOrder: async () => ({ id: otherOrderId, owner_id: null, guest_token_hash: await sha256Hex(guestToken), status: 'awaiting_review', payment_status: 'unpaid' }) })
  assert.equal((await post(foreign.handler)).status, 404)
  assert.equal(foreign.acceptances.length, 0)
  const foreignVersion = await createHarness({ getLine: async () => ({ id: lineId, order_id: otherOrderId, status: 'awaiting_review' }) })
  assert.equal((await post(foreignVersion.handler)).status, 404)
  assert.equal(foreignVersion.acceptances.length, 0)
})

test('acceptance rejects changed keys, locked orders, wrong statement, mixed auth, and CORS', async () => {
  const { handler, acceptances } = await createHarness()
  assert.equal((await post(handler, { key: '00000000-0000-4000-8000-000000000008' })).status, 201)
  assert.equal((await post(handler)).status, 409)
  const locked = await createHarness({ getOrder: async () => ({ id: orderId, owner_id: null, guest_token_hash: await sha256Hex(guestToken), status: 'paid', payment_status: 'paid' }) })
  assert.equal((await post(locked.handler)).status, 409)
  assert.equal((await post(handler, { statement: 'unapproved-statement' })).status, 400)
  assert.equal((await post(handler, { originHeader: 'https://shop.example.test.attacker.invalid' })).status, 403)
  const mixed = await post(await createHarness({ getAuthenticatedUser: async () => userId }).then((result) => result.handler), { authorization: `Bearer ${'s'.repeat(30)}` })
  assert.equal(mixed.status, 400)
  assert.equal(acceptances.length, 1)
})

test('acceptance is disabled by default and OPTIONS is bodyless', async () => {
  const { handler } = await createHarness({ acceptanceEnabled: false })
  assert.equal((await post(handler)).status, 503)
  const preflight = await handler(new Request('https://qa.example.test/functions/v1/commerce-artwork-accept', {
    method: 'OPTIONS', headers: { origin },
  }))
  assert.equal(preflight.status, 204)
  assert.equal(await preflight.text(), '')
})
