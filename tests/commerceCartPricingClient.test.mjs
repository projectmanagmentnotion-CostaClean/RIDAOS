import assert from 'node:assert/strict'
import test from 'node:test'
import { createCommerceCartPricingClient } from '../src/features/cart/utils/commerceCartPricingClient.mjs'

const item = {
  id: 'dti-line', catalogEntryId: 'dtf-metro', lineQuantity: 2,
  configuration: { meters: 1, notes: 'private' },
  pricing: { total: 0.01 }, artwork: { fileName: 'art.png' },
}
const success = {
  currency: 'EUR', vatIncluded: true,
  lines: [{ lineId: 'dti-line', productId: 'dtf-metro', lineQuantity: 2, unitProductTotalCents: 1500, productTotalCents: 3000, vatIncluded: true, quoteRequired: false, finalTotalKnown: true, preparationWorkingDays: 2, requiresManualTimeline: false }],
  productSubtotalCents: 3000,
  shippingQuoteRequired: false, shippingCents: 500, dispatchAfterAllLinesReady: false, quoteRequired: false,
  finalTotalKnown: true, totalCents: 3500, paymentEligible: false, blockers: [],
}

test('Commerce pricing client calls only the pricing function with the minimal DTO', async () => {
  let captured
  const client = createCommerceCartPricingClient({
    supabaseUrl: 'https://qa.example.supabase.co/', anonKey: 'public-anon-key',
    fetchImpl: async (url, options) => {
      captured = { url, options }
      return new Response(JSON.stringify(success), { status: 200, headers: { 'content-type': 'application/json' } })
    },
  })
  const result = await client.priceCart([item], 'standard')
  assert.equal(captured.url, 'https://qa.example.supabase.co/functions/v1/commerce-cart-pricing')
  assert.equal(captured.options.method, 'POST')
  assert.equal(captured.options.headers.apikey, 'public-anon-key')
  assert.equal(captured.options.credentials, 'omit')
  assert.equal(captured.options.cache, 'no-store')
  assert.equal(captured.options.body.includes('private'), false)
  assert.equal(captured.options.body.includes('art.png'), false)
  assert.equal(captured.options.body.includes('0.01'), false)
  assert.equal(result.paymentEligible, false)
})

test('Commerce pricing client accepts the approved mixed basket with one 5 EUR gross shipment', async () => {
  const mixedItems = [
    { id: 'dti-mixed', catalogEntryId: 'dtf-metro', configuration: { meters: 6 }, pricing: { total: 0 } },
    { id: 'stickers-mixed', catalogEntryId: 'pegatina-sin-laminar', configuration: { options: { quantity: '100', shape: 'square', widthCm: '8', heightCm: '8', finish: 'matte', additionalDesigns: '0', adaptation: 'none' } }, pricing: { total: 0 } },
  ]
  const response = {
    currency: 'EUR', vatIncluded: true,
    lines: [
      { lineId: 'dti-mixed', productId: 'dtf-metro', lineQuantity: 1, unitProductTotalCents: 9000, productTotalCents: 9000, vatIncluded: true, quoteRequired: false, finalTotalKnown: true, preparationWorkingDays: 3, requiresManualTimeline: false },
      { lineId: 'stickers-mixed', productId: 'pegatina-sin-laminar', lineQuantity: 1, unitProductTotalCents: 4500, productTotalCents: 4500, vatIncluded: true, quoteRequired: false, finalTotalKnown: true, preparationWorkingDays: 2, requiresManualTimeline: false },
    ],
    productSubtotalCents: 13500, shippingQuoteRequired: false, shippingCents: 500, dispatchAfterAllLinesReady: true,
    quoteRequired: false, finalTotalKnown: true, totalCents: 14000, paymentEligible: false,
    blockers: ['artwork_validation_and_acceptance_required', 'order_creation_and_payment_are_not_part_of_this_preflight'],
  }
  const client = createCommerceCartPricingClient({
    supabaseUrl: 'https://qa.example.supabase.co', anonKey: 'public',
    fetchImpl: async () => new Response(JSON.stringify(response), { status: 200, headers: { 'content-type': 'application/json' } }),
  })

  const result = await client.priceCart(mixedItems, 'standard')
  assert.equal(result.shippingQuoteRequired, false)
  assert.equal(result.shippingCents, 500)
  assert.equal(result.dispatchAfterAllLinesReady, true)
  assert.equal(result.totalCents, 14000)
})

test('Commerce pricing client refuses insecure/non-project URLs and missing public configuration', () => {
  assert.throws(() => createCommerceCartPricingClient({ supabaseUrl: 'http://remote.example', anonKey: 'public' }), /secure Supabase/)
  assert.throws(() => createCommerceCartPricingClient({ supabaseUrl: 'https://attacker.example', anonKey: 'public' }), /secure Supabase/)
  assert.throws(() => createCommerceCartPricingClient({ supabaseUrl: 'https://qa.example.supabase.co/path', anonKey: 'public' }), /secure Supabase/)
  assert.throws(() => createCommerceCartPricingClient({ supabaseUrl: 'https://qa.example.supabase.co', anonKey: '' }), /public, non-privileged/)
  assert.throws(() => createCommerceCartPricingClient({ supabaseUrl: 'https://qa.example.supabase.co', anonKey: 'sb_secret_do-not-use' }), /public, non-privileged/)
  const serviceRolePayload = Buffer.from(JSON.stringify({ role: 'service_role' })).toString('base64url')
  assert.throws(() => createCommerceCartPricingClient({ supabaseUrl: 'https://qa.example.supabase.co', anonKey: `header.${serviceRolePayload}.signature` }), /public, non-privileged/)
})

test('Commerce pricing client maps HTTP, network, and malformed response failures to safe messages', async () => {
  const errorResponse = createCommerceCartPricingClient({
    supabaseUrl: 'https://qa.example.supabase.co', anonKey: 'public',
    fetchImpl: async () => new Response('provider detail', { status: 503 }),
  })
  await assert.rejects(() => errorResponse.priceCart([item], 'standard'), /No se pudo validar/)

  const networkError = createCommerceCartPricingClient({
    supabaseUrl: 'https://qa.example.supabase.co', anonKey: 'public',
    fetchImpl: async () => { throw new Error('private network detail') },
  })
  await assert.rejects(() => networkError.priceCart([item], 'standard'), (error) => {
    assert.match(error.message, /No se pudo validar/)
    assert.equal(error.message.includes('private network detail'), false)
    return true
  })

  const invalidResponse = createCommerceCartPricingClient({
    supabaseUrl: 'https://qa.example.supabase.co', anonKey: 'public',
    fetchImpl: async () => new Response(JSON.stringify({ ...success, paymentEligible: true }), { status: 200 }),
  })
  await assert.rejects(() => invalidResponse.priceCart([item], 'standard'), /no válido/)

  const inconsistentSubtotal = createCommerceCartPricingClient({
    supabaseUrl: 'https://qa.example.supabase.co', anonKey: 'public',
    fetchImpl: async () => new Response(JSON.stringify({ ...success, productSubtotalCents: 2999 }), { status: 200 }),
  })
  await assert.rejects(() => inconsistentSubtotal.priceCart([item], 'standard'), /no válido/)

  const duplicateLineIds = createCommerceCartPricingClient({
    supabaseUrl: 'https://qa.example.supabase.co', anonKey: 'public',
    fetchImpl: async () => new Response(JSON.stringify({ ...success, lines: [success.lines[0], success.lines[0]], productSubtotalCents: 6000, shippingQuoteRequired: true, shippingCents: null, quoteRequired: true, finalTotalKnown: false, totalCents: null }), { status: 200 }),
  })
  await assert.rejects(() => duplicateLineIds.priceCart([item], 'standard'), /no válido/)

  const wrongRequestedLine = createCommerceCartPricingClient({
    supabaseUrl: 'https://qa.example.supabase.co', anonKey: 'public',
    fetchImpl: async () => new Response(JSON.stringify({
      ...success,
      lines: [{ ...success.lines[0], lineQuantity: 3, productTotalCents: 4500 }],
      productSubtotalCents: 4500, shippingCents: 0, totalCents: 4500,
    }), { status: 200 }),
  })
  await assert.rejects(() => wrongRequestedLine.priceCart([item], 'pickup'), /distintas a la cesta enviada/)
})
