import assert from 'node:assert/strict'
import test from 'node:test'
import { createCommerceArtworkAcceptanceClient } from '../src/features/account/commerceArtworkAcceptanceClient.mjs'

const supabaseUrl = 'https://uzldkpnenmfjfwqfkhre.supabase.co'
const anonKey = 'sb_publishable_ridaos_commerce_qa'
const orderId = '00000000-0000-4000-8000-000000000001'
const versionId = '00000000-0000-4000-8000-000000000003'

test('artwork acceptance client is restricted to QA/local and refuses privileged keys', () => {
  assert.throws(() => createCommerceArtworkAcceptanceClient({ supabaseUrl: 'https://cvpagedrlculkqvvwxvu.supabase.co', anonKey }), /QA project/)
  assert.throws(() => createCommerceArtworkAcceptanceClient({ supabaseUrl, anonKey: 'sb_secret_forbidden' }), /non-privileged/)
})

test('acceptance sends the exact statement, ownership credential, and idempotency key without cookies', async () => {
  let captured
  const client = createCommerceArtworkAcceptanceClient({
    supabaseUrl,
    anonKey,
    fetchImpl: async (url, options) => {
      captured = { url: String(url), options }
      return new Response(JSON.stringify({ versionId, acceptedAt: '2026-12-29T12:00:00.000Z', idempotentReplay: false }), { status: 201 })
    },
  })
  const result = await client.acceptReference({ orderId, versionId, idempotencyKey: versionId, authorization: `Bearer ${'s'.repeat(30)}` })
  assert.equal(result.versionId, versionId)
  assert.match(captured.url, /commerce-artwork-accept$/)
  assert.equal(captured.options.headers.authorization, `Bearer ${'s'.repeat(30)}`)
  assert.equal(captured.options.headers['idempotency-key'], versionId)
  assert.equal(captured.options.credentials, 'omit')
  assert.equal(captured.options.cache, 'no-store')
  assert.deepEqual(JSON.parse(captured.options.body), { orderId, versionId, acceptanceStatementVersion: 'reference-approval-v1' })
})

test('guest acceptance keeps its possession token in a header and rejects mixed credentials', async () => {
  let headers
  const token = 'c'.repeat(64)
  const client = createCommerceArtworkAcceptanceClient({
    supabaseUrl,
    anonKey,
    fetchImpl: async (_url, options) => {
      headers = options.headers
      return new Response(JSON.stringify({ versionId, acceptedAt: '2026-12-29T12:00:00.000Z', idempotentReplay: true }), { status: 200 })
    },
  })
  assert.equal((await client.acceptReference({ orderId, versionId, idempotencyKey: versionId, guestAccessToken: token })).idempotentReplay, true)
  assert.equal(headers['x-commerce-order-token'], token)
  assert.equal(headers.authorization, undefined)
  await assert.rejects(client.acceptReference({ orderId, versionId, idempotencyKey: versionId, guestAccessToken: token, authorization: `Bearer ${'s'.repeat(30)}` }), /sesión de cuenta/)
})

test('acceptance client maps safe errors and rejects forged or expanded responses', async () => {
  const conflict = createCommerceArtworkAcceptanceClient({ supabaseUrl, anonKey, fetchImpl: async () => new Response(JSON.stringify({ error: 'artwork_already_accepted' }), { status: 409 }) })
  await assert.rejects(conflict.acceptReference({ orderId, versionId, idempotencyKey: versionId, authorization: `Bearer ${'s'.repeat(30)}` }), /ya se aceptó/)
  const forged = createCommerceArtworkAcceptanceClient({ supabaseUrl, anonKey, fetchImpl: async () => new Response(JSON.stringify({ versionId, acceptedAt: 'not-a-date', idempotentReplay: false, acceptedBy: 'private' }), { status: 201 }) })
  await assert.rejects(forged.acceptReference({ orderId, versionId, idempotencyKey: versionId, authorization: `Bearer ${'s'.repeat(30)}` }))
})
