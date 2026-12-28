import assert from 'node:assert/strict'
import test from 'node:test'
import { createCommerceCartPricingHandler } from '../supabase/functions/_shared/commerceCartPricingHandler.mjs'

const origin = 'https://ridaos-preview.example'
const handler = createCommerceCartPricingHandler(origin)
const body = JSON.stringify({
  items: [{ lineId: 'line-1', productId: 'dtf-metro', configuration: { meters: '1' } }],
  shippingMethod: 'standard',
})

function request(path, { method = 'POST', headers = {}, body: requestBody } = {}) {
  return new Request(`https://edge.example/${path}`, {
    method,
    headers: { origin, ...headers },
    body: requestBody,
  })
}

test('Commerce pricing HTTP handler returns the bounded read-only server result', async () => {
  const response = await handler(request('commerce-cart-pricing', {
    headers: { 'content-type': 'application/json' },
    body,
  }))
  const result = await response.json()
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('access-control-allow-origin'), origin)
  assert.equal(response.headers.get('cache-control'), 'no-store')
  assert.equal(result.totalCents, 2000)
  assert.equal(result.paymentEligible, false)
})

test('Commerce pricing handler rejects absent or unlisted origins and only exposes exact CORS', async () => {
  const unlisted = createCommerceCartPricingHandler('https://ridaos-preview.example')
  const rejected = await unlisted(new Request('https://edge.example/pricing', {
    method: 'POST', headers: { origin: 'https://attacker.example', 'content-type': 'application/json' }, body,
  }))
  assert.equal(rejected.status, 403)
  assert.equal(rejected.headers.get('access-control-allow-origin'), null)

  const absent = await handler(new Request('https://edge.example/pricing', { method: 'POST', body }))
  assert.equal(absent.status, 403)
})

test('Commerce pricing handler answers preflight and rejects other methods', async () => {
  const options = await handler(request('pricing', { method: 'OPTIONS' }))
  const get = await handler(request('pricing', { method: 'GET' }))
  assert.equal(options.status, 204)
  assert.equal(options.headers.get('access-control-allow-methods'), 'POST, OPTIONS')
  assert.equal(options.headers.get('access-control-allow-headers'), 'apikey, content-type')
  assert.equal(get.status, 405)
})

test('Commerce pricing handler bounds and parses request bodies without exposing validation detail', async () => {
  const malformed = await handler(request('pricing', { body: '{', headers: { 'content-length': '1' } }))
  const oversized = await handler(request('pricing', {
    body: '{}'.padEnd(16 * 1024 + 2, ' '),
  }))
  const invalidCart = await handler(request('pricing', {
    body: JSON.stringify({ items: [], shippingMethod: 'pickup' }),
  }))
  assert.equal(malformed.status, 400)
  assert.deepEqual(await malformed.json(), { error: 'invalid_request' })
  assert.equal(oversized.status, 413)
  assert.deepEqual(await invalidCart.json(), { error: 'invalid_cart_configuration' })
})

test('Commerce pricing handler cancels a streamed body as soon as it crosses the limit', async () => {
  let cancelled = false
  const largeBody = new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array(16 * 1024))
      controller.enqueue(new Uint8Array(16 * 1024))
    },
    cancel() { cancelled = true },
  })
  const response = await handler(new Request('https://edge.example/pricing', {
    method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: largeBody,
    // Required by Node's Request implementation when the body is a stream.
    duplex: 'half',
  }))

  assert.equal(response.status, 413)
  assert.equal(cancelled, true)
})
