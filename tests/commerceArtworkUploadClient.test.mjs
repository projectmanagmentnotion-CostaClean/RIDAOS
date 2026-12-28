import assert from 'node:assert/strict'
import test from 'node:test'
import { createCommerceArtworkUploadClient } from '../src/features/cart/utils/commerceArtworkUploadClient.mjs'

const supabaseUrl = 'https://uzldkpnenmfjfwqfkhre.supabase.co'
const anonKey = 'sb_publishable_ridaos_commerce_qa'
const orderId = '00000000-0000-4000-8000-000000000001'
const idempotencyKey = '987c0e8a-b874-46e8-ace7-bd1f6c30e091'
const guestAccessToken = 'c'.repeat(64)
const file = new File(['synthetic artwork'], 'artwork.png', { type: 'image/png' })
const success = {
  versionId: '00000000-0000-4000-8000-000000000003', version: 1,
  validation: 'passed', reviewRequired: false,
}

test('Commerce artwork client is limited to the exact QA project or local Supabase', () => {
  assert.throws(() => createCommerceArtworkUploadClient({ supabaseUrl: 'https://cvpagedrlculkqvvwxvu.supabase.co', anonKey }), /QA project/)
  assert.throws(() => createCommerceArtworkUploadClient({ supabaseUrl: `${supabaseUrl}.evil.invalid`, anonKey }), /QA project/)
  assert.throws(() => createCommerceArtworkUploadClient({ supabaseUrl, anonKey: 'sb_secret_do_not_use' }), /non-privileged/)
  assert.doesNotThrow(() => createCommerceArtworkUploadClient({ supabaseUrl: 'http://127.0.0.1:54321', anonKey }))
})

test('Commerce artwork client submits a private multipart upload without cookies or a guessed content type', async () => {
  let captured
  const client = createCommerceArtworkUploadClient({
    supabaseUrl,
    anonKey,
    fetchImpl: async (url, options) => {
      captured = { url, options }
      return new Response(JSON.stringify(success), { status: 201 })
    },
  })
  const result = await client.uploadArtwork({
    orderId, lineKey: 'cart-line-1', file, idempotencyKey, guestAccessToken,
  })
  assert.deepEqual(result, success)
  assert.equal(captured.url, `${supabaseUrl}/functions/v1/commerce-artwork`)
  assert.equal(captured.options.method, 'POST')
  assert.equal(captured.options.credentials, 'omit')
  assert.equal(captured.options.cache, 'no-store')
  assert.equal(captured.options.headers.apikey, anonKey)
  assert.equal(captured.options.headers['idempotency-key'], idempotencyKey)
  assert.equal(captured.options.headers['x-commerce-order-token'], guestAccessToken)
  assert.equal(captured.options.headers['content-type'], undefined)
  assert.equal(captured.options.body.get('orderId'), orderId)
  assert.equal(captured.options.body.get('lineKey'), 'cart-line-1')
  assert.equal(captured.options.body.get('file').name, file.name)
})

test('Commerce artwork account upload uses bearer auth instead of guest credentials', async () => {
  let captured
  const client = createCommerceArtworkUploadClient({
    supabaseUrl, anonKey,
    fetchImpl: async (_url, options) => {
      captured = options
      return new Response(JSON.stringify({ ...success, validation: 'manual_review', reviewRequired: true }), { status: 200 })
    },
  })
  const result = await client.uploadArtwork({
    orderId, lineKey: 'cart-line-1', file, idempotencyKey, authorization: `Bearer ${'s'.repeat(30)}`,
  })
  assert.equal(result.validation, 'manual_review')
  assert.equal(result.reviewRequired, true)
  assert.equal(captured.headers.authorization, `Bearer ${'s'.repeat(30)}`)
  assert.equal(captured.headers['x-commerce-order-token'], undefined)
})

test('Commerce artwork client rejects invalid identifiers, access and file sizes before fetch', async () => {
  let calls = 0
  const client = createCommerceArtworkUploadClient({ supabaseUrl, anonKey, fetchImpl: async () => { calls += 1 } })
  const base = { orderId, lineKey: 'cart-line-1', file, idempotencyKey, guestAccessToken }
  await assert.rejects(client.uploadArtwork({ ...base, orderId: 'not-an-id' }), /línea del pedido/)
  await assert.rejects(client.uploadArtwork({ ...base, guestAccessToken: undefined }), /acceso seguro/)
  await assert.rejects(client.uploadArtwork({ ...base, authorization: `Bearer ${'s'.repeat(30)}`, guestAccessToken }), /sesión de cuenta/)
  await assert.rejects(client.uploadArtwork({ ...base, file: new File([new Uint8Array(20 * 1024 * 1024 + 1)], 'large.png', { type: 'image/png' }) }), /20 MB/)
  assert.equal(calls, 0)
})

test('Commerce artwork client maps server failures to safe Spanish messages', async () => {
  const client = createCommerceArtworkUploadClient({
    supabaseUrl, anonKey,
    fetchImpl: async () => new Response(JSON.stringify({ error: 'order_locked', internal: 'private detail' }), { status: 409 }),
  })
  await assert.rejects(client.uploadArtwork({
    orderId, lineKey: 'cart-line-1', file, idempotencyKey, guestAccessToken,
  }), (error) => error.message === 'El pedido ya no admite cambios de archivo.')
})
