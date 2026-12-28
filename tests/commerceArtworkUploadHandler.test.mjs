import assert from 'node:assert/strict'
import test from 'node:test'
import { deflateSync } from 'node:zlib'
import { createCommerceArtworkUploadHandler } from '../supabase/functions/_shared/commerceArtworkUploadHandler.mjs'
import { sha256Hex } from '../supabase/functions/_shared/dtiCommerce.mjs'

const origin = 'https://shop.example.test'
const orderId = '00000000-0000-4000-8000-000000000001'
const lineId = '00000000-0000-4000-8000-000000000002'
const lineKey = 'cart-line-1'
const token = 'c'.repeat(64)
const idempotencyKey = '987c0e8a-b874-46e8-ace7-bd1f6c30e091'

function makePng(pixel = [0, 0, 0, 0]) {
  const crc32 = (bytes) => {
    let crc = 0xffffffff
    for (const byte of bytes) {
      crc ^= byte
      for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
    }
    return (crc ^ 0xffffffff) >>> 0
  }
  const chunk = (type, data) => {
    const typeBytes = Buffer.from(type)
    const payload = Buffer.concat([typeBytes, data])
    const length = Buffer.alloc(4)
    length.writeUInt32BE(data.length)
    const crc = Buffer.alloc(4)
    crc.writeUInt32BE(crc32(payload))
    return Buffer.concat([length, payload, crc])
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(1, 0)
  ihdr.writeUInt32BE(1, 4)
  ihdr[8] = 8
  ihdr[9] = 6
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr), chunk('IDAT', deflateSync(Buffer.from([0, ...pixel]))), chunk('IEND', Buffer.alloc(0)),
  ])
}

async function createHarness(overrides = {}) {
  const storage = []
  const versions = []
  const events = []
  const reviewUpdates = []
  const handler = createCommerceArtworkUploadHandler({
    allowedOrigins: origin,
    uploadEnabled: true,
    guestTokenSecret: 'commerce-qa-guest-token-secret-32-bytes-min',
    getAuthenticatedUser: async () => null,
    getOrder: async (targetOrderId) => targetOrderId === orderId
      ? ({ id: orderId, owner_id: null, guest_token_hash: await sha256Hex(token), status: 'awaiting_artwork', payment_status: 'unpaid' })
      : null,
    getLine: async (targetOrderId, targetLineKey) => targetOrderId === orderId && targetLineKey === lineKey
      ? { id: lineId, order_id: orderId, line_key: lineKey, status: 'awaiting_artwork' } : null,
    getExistingVersion: async () => null,
    getLatestVersionNumber: async () => 0,
    uploadPrivateFile: async (value) => { storage.push(value) },
    createVersion: async (value) => {
      const version = { id: '00000000-0000-4000-8000-000000000003', versionNumber: value.versionNumber, validationStatus: value.validationStatus }
      versions.push({ ...value, version })
      return version
    },
    createEvent: async (value) => { events.push(value) },
    deleteVersion: async () => undefined,
    deletePrivateFile: async (path) => { storage.splice(storage.findIndex((entry) => entry.storagePath === path), 1) },
    setReviewRequired: async (value) => { reviewUpdates.push(value) },
    ...overrides,
  })
  return { handler, storage, versions, events, reviewUpdates }
}

async function post(handler, { file = new File([makePng()], 'qa-art.png', { type: 'image/png' }), originHeader = origin, tokenHeader = token, order = orderId, line = lineKey, idem = idempotencyKey, auth } = {}) {
  const form = new FormData()
  form.set('orderId', order)
  form.set('lineKey', line)
  form.set('file', file)
  const headers = new Headers()
  if (originHeader) headers.set('origin', originHeader)
  if (tokenHeader) headers.set('x-commerce-order-token', tokenHeader)
  if (idem) headers.set('idempotency-key', idem)
  if (auth) headers.set('authorization', auth)
  return handler(new Request('https://qa.example.test/functions/v1/commerce-artwork', { method: 'POST', headers, body: form }))
}

test('Commerce artwork upload validates and stores privately for the exact order line without making payment eligible', async () => {
  const { handler, storage, versions, events } = await createHarness()
  const response = await post(handler)
  const payload = await response.json()
  assert.equal(response.status, 201)
  assert.equal(payload.validation, 'passed')
  assert.equal(payload.reviewRequired, false)
  assert.equal(storage.length, 1)
  assert.match(storage[0].storagePath, new RegExp(`^commerce/${orderId}/${lineId}/${idempotencyKey}/[0-9a-f]{64}$`))
  assert.equal(storage[0].storagePath.includes('qa-art.png'), false)
  assert.equal(versions.length, 1)
  assert.equal(versions[0].lineId, lineId)
  assert.equal(events.length, 1)
  assert.equal(JSON.stringify(payload).includes('signedUrl'), false)
})

test('Commerce artwork rejects a different order, a different line and a mismatched guest token', async () => {
  const { handler, storage } = await createHarness()
  assert.equal((await post(handler, { order: '00000000-0000-4000-8000-000000000004' })).status, 404)
  assert.equal((await post(handler, { line: 'other-line' })).status, 404)
  assert.equal((await post(handler, { tokenHeader: 'd'.repeat(64) })).status, 403)
  assert.equal(storage.length, 0)
})

test('Commerce artwork rejects origins, locked payment state and disabled upload before storing', async () => {
  const disabled = await createHarness({ uploadEnabled: false })
  assert.equal((await post(disabled.handler)).status, 503)
  const badOrigin = await createHarness()
  assert.equal((await post(badOrigin.handler, { originHeader: 'https://shop.example.test.attacker.invalid' })).status, 403)
  const locked = await createHarness({ getOrder: async () => ({ id: orderId, owner_id: null, guest_token_hash: await sha256Hex(token), status: 'cancelled', payment_status: 'unpaid' }) })
  assert.equal((await post(locked.handler)).status, 409)
  assert.equal(disabled.storage.length + badOrigin.storage.length + locked.storage.length, 0)
})

test('Commerce artwork answers exact-origin preflight without a forbidden 204 response body', async () => {
  const { handler } = await createHarness()
  const response = await handler(new Request('https://qa.example.test/functions/v1/commerce-artwork', {
    method: 'OPTIONS', headers: { origin },
  }))
  assert.equal(response.status, 204)
  assert.equal(response.headers.get('access-control-allow-origin'), origin)
  assert.equal(await response.text(), '')
})

test('Commerce artwork records vector files for manual review and does not accept them for production', async () => {
  const { handler, versions, reviewUpdates } = await createHarness()
  const file = new File(['<svg/>'], 'design.svg', { type: 'image/svg+xml' })
  const response = await post(handler, { file })
  const payload = await response.json()
  assert.equal(response.status, 201)
  assert.equal(payload.validation, 'manual_review')
  assert.equal(payload.reviewRequired, true)
  assert.equal(versions[0].validationStatus, 'manual_review')
  assert.equal(reviewUpdates.length, 1)
})

test('Commerce artwork uses idempotency by digest and rejects a different file for the same key', async () => {
  const digest = await sha256Hex(new Uint8Array(makePng()))
  const prior = { id: '00000000-0000-4000-8000-000000000003', version_number: 1, sha256_hex: digest, validation_status: 'passed' }
  const { handler, storage } = await createHarness({ getExistingVersion: async () => prior })
  const retry = await post(handler)
  assert.equal(retry.status, 200)
  const different = await post(handler, { file: new File([makePng([1, 2, 3, 4])], 'qa-art.png', { type: 'image/png' }) })
  assert.equal(different.status, 409)
  assert.equal(storage.length, 0)
})

test('Commerce artwork blocks invalid server-side bytes and enforces the 20 MiB file limit', async () => {
  const { handler, storage } = await createHarness()
  assert.equal((await post(handler, { file: new File(['not png'], 'broken.png', { type: 'image/png' }) })).status, 422)
  assert.equal((await post(handler, { file: new File([new Uint8Array(20 * 1024 * 1024 + 1)], 'large.png', { type: 'image/png' }) })).status, 413)
  assert.equal(storage.length, 0)
})

test('Commerce artwork never returns public or signed file paths and keeps failed persistence compensated', async () => {
  const { handler, storage } = await createHarness({ createEvent: async () => { throw new Error('private database details') } })
  const response = await post(handler)
  assert.equal(response.status, 503)
  assert.deepEqual(await response.json(), { error: 'upload_unavailable' })
  assert.equal(storage.length, 0)
})

test('Commerce artwork never deletes an existing blob when a concurrent idempotent upload collides', async () => {
  const existingBlob = { storagePath: `commerce/${orderId}/${lineId}/${idempotencyKey}/${'a'.repeat(64)}` }
  const deletedPaths = []
  const { handler, versions } = await createHarness({
    uploadPrivateFile: async () => { throw new Error('object_already_exists') },
    deletePrivateFile: async (path) => { deletedPaths.push(path) },
  })
  const response = await post(handler)
  assert.equal(response.status, 503)
  assert.equal(versions.length, 0)
  assert.deepEqual(deletedPaths, [])
  assert.ok(existingBlob.storagePath)
})
