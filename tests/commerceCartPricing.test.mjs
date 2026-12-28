import assert from 'node:assert/strict'
import test from 'node:test'
import { calculateCommerceCartPricing } from '../supabase/functions/_shared/commerceCartPricing.mjs'

const stickerConfiguration = {
  quantity: '100', shape: 'square', widthCm: '8', heightCm: '8', finish: 'matte',
  additionalDesigns: '0', adaptation: 'none',
}

test('Commerce server preflight prices one DTI line from approved server rules', () => {
  const result = calculateCommerceCartPricing({
    items: [{ lineId: 'line-dti', productId: 'dtf-metro', configuration: { meters: '1' } }],
    shippingMethod: 'standard',
  })
  assert.equal(result.productSubtotalCents, 1500)
  assert.equal(result.shippingCents, 500)
  assert.equal(result.totalCents, 2000)
  assert.equal(result.dispatchAfterAllLinesReady, false)
  assert.equal(result.lines[0].preparationWorkingDays, 2)
  assert.equal(result.paymentEligible, false)
})

test('Commerce server preflight applies cart line quantity to DTI and Sticker Lab pack totals', () => {
  const dti = calculateCommerceCartPricing({
    items: [{ lineId: 'line-dti', lineQuantity: 2, productId: 'dtf-metro', configuration: { meters: '1' } }],
    shippingMethod: 'pickup',
  })
  const stickers = calculateCommerceCartPricing({
    items: [{ lineId: 'line-sticker', lineQuantity: 3, productId: 'pegatina-sin-laminar', configuration: stickerConfiguration }],
    shippingMethod: 'pickup',
  })
  assert.equal(dti.lines[0].unitProductTotalCents, 1500)
  assert.equal(dti.lines[0].productTotalCents, 3000)
  assert.equal(dti.totalCents, 3000)
  assert.equal(stickers.lines[0].unitProductTotalCents, 4500)
  assert.equal(stickers.lines[0].productTotalCents, 13500)
  assert.equal(stickers.totalCents, 13500)
})

test('Commerce server preflight prices one Sticker Lab line and keeps VAT-inclusive shipping exact', () => {
  const result = calculateCommerceCartPricing({
    items: [{ lineId: 'line-sticker', productId: 'pegatina-sin-laminar', configuration: stickerConfiguration }],
    shippingMethod: 'standard',
  })
  assert.equal(result.productSubtotalCents, 4500)
  assert.equal(result.shippingCents, 500)
  assert.equal(result.totalCents, 5000)
  assert.equal(result.lines[0].preparationWorkingDays, 2)
  assert.equal(result.paymentEligible, false)
})

test('mixed DTI and Sticker Lab uses one 5 EUR gross shipment and waits for both preparation lines', () => {
  const result = calculateCommerceCartPricing({
    items: [
      { lineId: 'line-dti', productId: 'dtf-metro', configuration: { meters: '6' } },
      { lineId: 'line-sticker', productId: 'pegatina-sin-laminar', configuration: stickerConfiguration },
    ],
    shippingMethod: 'standard',
  })
  assert.equal(result.productSubtotalCents, 13500)
  assert.equal(result.shippingQuoteRequired, false)
  assert.equal(result.shippingCents, 500)
  assert.equal(result.totalCents, 14000)
  assert.equal(result.dispatchAfterAllLinesReady, true)
  assert.equal(result.finalTotalKnown, true)
  assert.equal(result.lines[0].preparationWorkingDays, 3)
  assert.equal(result.lines[1].preparationWorkingDays, 2)
  assert.ok(!result.blockers.includes('multi_line_shipping_policy_required'))
  assert.equal(result.paymentEligible, false)
})

test('quote-required and long DTI lines never receive a payable total or guessed timeline', () => {
  const quote = calculateCommerceCartPricing({
    items: [{ lineId: 'line-adaptation', productId: 'dtf-metro', configuration: { meters: '1', adaptationRequested: true } }],
    shippingMethod: 'pickup',
  })
  const longRun = calculateCommerceCartPricing({
    items: [{ lineId: 'line-long', productId: 'dtf-metro', configuration: { meters: '11' } }],
    shippingMethod: 'pickup',
  })
  assert.equal(quote.totalCents, null)
  assert.ok(quote.blockers.includes('professional_quote_required'))
  assert.equal(longRun.lines[0].preparationWorkingDays, null)
  assert.equal(longRun.lines[0].requiresManualTimeline, true)
  assert.equal(longRun.paymentEligible, false)
})

test('Commerce server preflight rejects duplicate lines and untrusted or unsupported fields', () => {
  const line = { lineId: 'line-1', productId: 'dtf-metro', configuration: { meters: '1' } }
  assert.throws(() => calculateCommerceCartPricing({ items: [line, line], shippingMethod: 'pickup' }), /duplicated/)
  assert.throws(() => calculateCommerceCartPricing({ items: [{ ...line, clientTotalCents: 1 }], shippingMethod: 'pickup' }), /unsupported field/)
  assert.throws(() => calculateCommerceCartPricing({ items: [{ ...line, productId: 'unknown' }], shippingMethod: 'pickup' }), /unsupported/)
  assert.throws(() => calculateCommerceCartPricing({ items: [{ ...line, configuration: { meters: '1', urgency: 'express' } }], shippingMethod: 'pickup' }), /unsupported field/)
  assert.throws(() => calculateCommerceCartPricing({ items: [{ ...line, lineQuantity: 0 }], shippingMethod: 'pickup' }), /quantity/)
  assert.throws(() => calculateCommerceCartPricing({ items: [{ ...line, lineQuantity: 1.5 }], shippingMethod: 'pickup' }), /quantity/)
})
