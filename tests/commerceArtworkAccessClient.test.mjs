import assert from 'node:assert/strict'
import test from 'node:test'
import { createCommerceArtworkAccessClient } from '../src/features/account/commerceArtworkAccessClient.mjs'

const supabaseUrl = 'https://uzldkpnenmfjfwqfkhre.supabase.co'
const anonKey = 'sb_publishable_ridaos_commerce_qa'
const orderId = '00000000-0000-4000-8000-000000000001'
const versionId = '00000000-0000-4000-8000-000000000003'
const signedUrl = `${supabaseUrl}/storage/v1/object/sign/dti-artwork/commerce%2F${orderId}%2Fline?token=short-lived`
const downloadName = 'ridaos-arte-v1.png'

test('artwork access client targets only QA or local and rejects privileged API keys', () => {
  assert.throws(() => createCommerceArtworkAccessClient({ supabaseUrl: 'https://cvpagedrlculkqvvwxvu.supabase.co', anonKey }), /QA project/)
  assert.throws(() => createCommerceArtworkAccessClient({ supabaseUrl: `${supabaseUrl}.evil.invalid`, anonKey }), /QA project/)
  assert.throws(() => createCommerceArtworkAccessClient({ supabaseUrl, anonKey: 'sb_secret_do_not_use' }), /non-privileged/)
  assert.doesNotThrow(() => createCommerceArtworkAccessClient({ supabaseUrl: 'http://localhost:54321', anonKey }))
})

test('account download requests use bearer auth, no cookies, and fetch only an exact-origin short-lived object', async () => {
  const captured = []
  const client = createCommerceArtworkAccessClient({
    supabaseUrl,
    anonKey,
    fetchImpl: async (url, options) => {
      captured.push({ url: String(url), options })
      return captured.length === 1
        ? new Response(JSON.stringify({ signedUrl, expiresIn: 45, downloadName }), { status: 200 })
        : new Response(new Uint8Array([1, 2, 3]), { status: 200 })
    },
  })
  const result = await client.downloadFile({ orderId, versionId, authorization: `Bearer ${'s'.repeat(30)}` })
  assert.equal(result.downloadName, downloadName)
  assert.equal(result.blob.size, 3)
  assert.equal(captured[0].url, `${supabaseUrl}/functions/v1/commerce-artwork-access?orderId=${orderId}&versionId=${versionId}`)
  assert.equal(captured[0].options.headers.authorization, `Bearer ${'s'.repeat(30)}`)
  assert.equal(captured[0].options.headers['x-commerce-order-token'], undefined)
  assert.equal(captured[0].options.credentials, 'omit')
  assert.equal(captured[0].options.cache, 'no-store')
  assert.equal(captured[0].options.redirect, 'error')
  assert.equal(captured[1].url, signedUrl)
  assert.equal(captured[1].options.credentials, 'omit')
})

test('guest downloads use a possession token only in a header and reject mixed credentials', async () => {
  const captured = []
  const token = 'c'.repeat(64)
  const client = createCommerceArtworkAccessClient({
    supabaseUrl,
    anonKey,
    fetchImpl: async (_url, options) => {
      captured.push(options)
      return captured.length === 1
        ? new Response(JSON.stringify({ signedUrl, expiresIn: 45, downloadName }), { status: 200 })
        : new Response(new Uint8Array([1]), { status: 200 })
    },
  })
  assert.equal((await client.downloadFile({ orderId, versionId, guestAccessToken: token })).downloadName, downloadName)
  assert.equal(captured[0].headers['x-commerce-order-token'], token)
  assert.equal(captured[0].headers.authorization, undefined)
  await assert.rejects(client.downloadFile({ orderId, versionId, guestAccessToken: token, authorization: `Bearer ${'s'.repeat(30)}` }), /sesión de cuenta/)
})

test('client rejects untrusted, persistent, malformed, or overlong download URLs', async () => {
  for (const payload of [
    { signedUrl: 'https://attacker.invalid/storage/v1/object/sign/dti-artwork/x?token=x', expiresIn: 45, downloadName },
    { signedUrl: `${supabaseUrl}/storage/v1/object/sign/other/x?token=x`, expiresIn: 45, downloadName },
    { signedUrl, expiresIn: 61, downloadName },
    { signedUrl, expiresIn: 45, downloadName, storagePath: 'private/path' },
  ]) {
    const client = createCommerceArtworkAccessClient({ supabaseUrl, anonKey, fetchImpl: async () => new Response(JSON.stringify(payload), { status: 200 }) })
    await assert.rejects(client.downloadFile({ orderId, versionId, authorization: `Bearer ${'s'.repeat(30)}` }))
  }
})

test('download stream is capped at 20 MiB even when Content-Length is absent', async () => {
  let calls = 0
  const client = createCommerceArtworkAccessClient({
    supabaseUrl,
    anonKey,
    fetchImpl: async () => {
      calls += 1
      return calls === 1
        ? new Response(JSON.stringify({ signedUrl, expiresIn: 45, downloadName }), { status: 200 })
        : new Response(new ReadableStream({
          start(controller) {
            controller.enqueue(new Uint8Array(20 * 1024 * 1024))
            controller.enqueue(new Uint8Array(1))
            controller.close()
          },
        }), { status: 200 })
    },
  })
  await assert.rejects(client.downloadFile({ orderId, versionId, authorization: `Bearer ${'s'.repeat(30)}` }), /supera el límite/)
})
