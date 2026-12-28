import assert from 'node:assert/strict'
import test from 'node:test'
import { verifyCommerceCartPricingBeforeLocalOrder } from '../src/features/cart/utils/commerceCartPricingPreflight.mjs'

const item = { id: 'stickers', catalogEntryId: 'pegatina-sin-laminar' }
const priced = { finalTotalKnown: true, totalCents: 5000 }

test('checkout preflight verifies a supported cart before local demo save', async () => {
  let call
  const outcome = await verifyCommerceCartPricingBeforeLocalOrder({
    client: { priceCart: async (...args) => { call = args; return priced } },
    items: [item], shippingMethod: 'standard', expectedTotalCents: 5000,
  })
  assert.deepEqual(call, [[item], 'standard'])
  assert.deepEqual(outcome, { status: 'verified', totalCents: 5000 })
})

test('checkout preflight verifies the owner-approved DTI and Sticker Lab combined shipping total', async () => {
  const mixedItems = [
    { id: 'dti-mixed', catalogEntryId: 'dtf-metro' },
    { id: 'stickers-mixed', catalogEntryId: 'pegatina-sin-laminar' },
  ]
  const outcome = await verifyCommerceCartPricingBeforeLocalOrder({
    client: { priceCart: async (items, shippingMethod) => {
      assert.equal(items, mixedItems)
      assert.equal(shippingMethod, 'standard')
      return { finalTotalKnown: true, totalCents: 14000 }
    } },
    items: mixedItems,
    shippingMethod: 'standard',
    expectedTotalCents: 14000,
  })
  assert.deepEqual(outcome, { status: 'verified', totalCents: 14000 })
})

test('checkout preflight blocks unresolved or mismatched server totals', async () => {
  await assert.rejects(() => verifyCommerceCartPricingBeforeLocalOrder({
    client: { priceCart: async () => ({ finalTotalKnown: false, totalCents: null }) },
    items: [item], shippingMethod: 'pickup', expectedTotalCents: 4500,
  }), /falta confirmar/)
  await assert.rejects(() => verifyCommerceCartPricingBeforeLocalOrder({
    client: { priceCart: async () => priced },
    items: [item], shippingMethod: 'standard', expectedTotalCents: 4900,
  }), /no coincide/)
})

test('checkout preflight keeps unconfigured or unsupported local demos away from the network', async () => {
  let calls = 0
  const client = { priceCart: async () => { calls += 1; return priced } }
  assert.deepEqual(await verifyCommerceCartPricingBeforeLocalOrder({
    client: null, items: [item], shippingMethod: 'standard', expectedTotalCents: 5000,
  }), { status: 'not_configured' })
  assert.deepEqual(await verifyCommerceCartPricingBeforeLocalOrder({
    client, items: [{ id: 'cards', catalogEntryId: 'tarjetas-estandar' }], shippingMethod: 'standard', expectedTotalCents: 5000,
  }), { status: 'unsupported' })
  assert.deepEqual(await verifyCommerceCartPricingBeforeLocalOrder({
    client, items: [item], shippingMethod: 'express', expectedTotalCents: 5000,
  }), { status: 'unsupported' })
  assert.deepEqual(await verifyCommerceCartPricingBeforeLocalOrder({
    client, items: [item], shippingMethod: 'standard', expectedTotalCents: 5000, couponApplied: true,
  }), { status: 'unsupported' })
  assert.equal(calls, 0)
})
