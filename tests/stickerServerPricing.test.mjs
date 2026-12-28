import assert from 'node:assert/strict'
import test from 'node:test'
import { createStickerPricingHandler } from '../supabase/functions/_shared/stickerPricingHandler.mjs'

const handler = createStickerPricingHandler('https://qa.example')

test('server pricing handler rejects missing or mismatched allowlisted origin', async () => {
  const missing = await handler(new Request('https://edge.example', { method: 'POST' }))
  const mismatched = await handler(new Request('https://edge.example', { method: 'POST', headers: { origin: 'https://other.example' } }))
  assert.equal(missing.status, 403)
  assert.equal(mismatched.status, 403)
})

test('server pricing handler supports only read-only POST and preflight requests', async () => {
  const options = await handler(new Request('https://edge.example', { method: 'OPTIONS', headers: { origin: 'https://qa.example' } }))
  const get = await handler(new Request('https://edge.example', { method: 'GET', headers: { origin: 'https://qa.example' } }))
  assert.equal(options.status, 204)
  assert.equal(options.headers.get('access-control-allow-origin'), 'https://qa.example')
  assert.equal(get.status, 405)
})

test('server endpoint returns every approved pack total and per-unit price', async () => {
  const expected = new Map([
    [100, [4500, 0.45]],
    [200, [6500, 0.325]],
    [300, [8000, 0.267]],
    [500, [10000, 0.2]],
    [1000, [18000, 0.18]],
    [1500, [24000, 0.16]],
    [2000, [28000, 0.14]],
  ])

  for (const [quantity, [totalCents, unitPrice]] of expected) {
    const response = await handler(new Request('https://edge.example/sticker-pricing', {
      method: 'POST',
      headers: { origin: 'https://qa.example', 'content-type': 'application/json' },
      body: JSON.stringify({
        productId: 'pegatina-sin-laminar',
        configuration: {
          quantity: String(quantity), shape: 'square', widthCm: '8', heightCm: '8',
          finish: 'matte', additionalDesigns: '0', adaptation: 'none',
        },
      }),
    }))

    assert.equal(response.status, 200)
    const body = await response.json()
    assert.equal(body.totalCents, totalCents, `${quantity} uds total`)
    assert.equal(body.basePackCents, totalCents, `${quantity} uds base pack`)
    assert.equal(body.unitPrice, unitPrice, `${quantity} uds unit price`)
    assert.equal(body.vatIncluded, true)
    assert.equal(body.canAddToCart, true)
  }
})

test('server endpoint never turns unpriced options into a payable total', async () => {
  const response = await handler(new Request('https://edge.example/sticker-pricing', {
    method: 'POST',
    headers: { origin: 'https://qa.example', 'content-type': 'application/json' },
    body: JSON.stringify({
      productId: 'pegatina-sin-laminar',
      configuration: {
        quantity: '100', shape: 'square', widthCm: '8', heightCm: '8', finish: 'gloss',
        additionalDesigns: '1', adaptation: 'requested',
      },
    }),
  }))

  assert.equal(response.status, 200)
  const body = await response.json()
  assert.equal(body.quoteRequired, true)
  assert.equal(body.canAddToCart, false)
  assert.equal(body.finalTotalKnown, false)
  assert.equal(body.totalCents, null)
  assert.equal(body.basePackCents, 4500)
})

test('server endpoint rejects obsolete or non-primitive configuration fields', async () => {
  const request = (configuration) => handler(new Request('https://edge.example/sticker-pricing', {
    method: 'POST',
    headers: { origin: 'https://qa.example', 'content-type': 'application/json' },
    body: JSON.stringify({ productId: 'pegatina-sin-laminar', configuration }),
  }))
  const base = { quantity: '100', shape: 'square', widthCm: '8', heightCm: '8', finish: 'matte' }

  assert.equal((await request({ ...base, lamination: 'gloss' })).status, 400)
  assert.equal((await request({ ...base, quantity: [100] })).status, 400)
  assert.equal((await request({ ...base, adaptationRequested: 'yes' })).status, 400)
})
