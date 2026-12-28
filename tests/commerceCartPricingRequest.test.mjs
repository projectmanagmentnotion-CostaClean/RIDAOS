import assert from 'node:assert/strict'
import test from 'node:test'
import { buildCommerceCartPricingRequest } from '../src/features/cart/utils/commerceCartPricingRequest.mjs'
import { calculateCommerceCartPricing } from '../supabase/functions/_shared/commerceCartPricing.mjs'

test('Commerce cart adapter and server preflight agree for DTI quantity and exclude local fields', () => {
  const request = buildCommerceCartPricingRequest([{
    id: 'dti-line', catalogEntryId: 'dtf-metro', lineQuantity: 2,
    configuration: { meters: 1, adaptationRequested: false, notes: 'private note' },
    pricing: { total: 0.01 }, artwork: { fileName: 'customer-art.png' },
  }], 'standard')
  const result = calculateCommerceCartPricing(request)
  assert.deepEqual(request.items[0], {
    lineId: 'dti-line', lineQuantity: 2, productId: 'dtf-metro',
    configuration: { meters: 1, adaptationRequested: false },
  })
  assert.equal(JSON.stringify(request).includes('customer-art.png'), false)
  assert.equal(JSON.stringify(request).includes('private note'), false)
  assert.equal(JSON.stringify(request).includes('0.01'), false)
  assert.equal(result.totalCents, 3500)
  assert.equal(result.paymentEligible, false)
})

test('Commerce cart adapter maps Sticker Lab approved configuration and line quantity', () => {
  const request = buildCommerceCartPricingRequest([{
    id: 'sticker-line', catalogEntryId: 'pegatina-sin-laminar', lineQuantity: 2,
    configuration: {
      options: { quantity: '100', shape: 'square', widthCm: '8', heightCm: '8', finish: 'matte', additionalDesigns: '0', adaptation: 'none' },
      notes: 'not sent',
    },
    artwork: { fileName: 'private.pdf' },
  }], 'pickup')
  const result = calculateCommerceCartPricing(request)
  assert.equal(request.items[0].productId, 'pegatina-sin-laminar')
  assert.equal(result.totalCents, 9000)
  assert.equal(result.lines[0].lineQuantity, 2)
  assert.equal(JSON.stringify(request).includes('private.pdf'), false)
  assert.equal(JSON.stringify(request).includes('not sent'), false)
})

test('Commerce cart adapter rejects unknown products, unsupported Sticker fields, and invalid quantity', () => {
  assert.throws(() => buildCommerceCartPricingRequest([{ id: 'x', catalogEntryId: 'other', configuration: {} }], 'pickup'), /not supported/)
  assert.throws(() => buildCommerceCartPricingRequest([{
    id: 'sticker', catalogEntryId: 'pegatina-sin-laminar', configuration: { options: { shape: 'square', clientPrice: '0.01' } },
  }], 'pickup'), /unsupported field/)
  assert.throws(() => buildCommerceCartPricingRequest([{
    id: 'dti', catalogEntryId: 'dtf-metro', lineQuantity: 1.5, configuration: { meters: 1 },
  }], 'pickup'), /quantity/)
  assert.throws(() => buildCommerceCartPricingRequest([], 'pickup'), /line count/)
  assert.throws(() => buildCommerceCartPricingRequest([{ id: 'dti', catalogEntryId: 'dtf-metro', configuration: { meters: 1 } }], 'express'), /Shipping method/)
})
