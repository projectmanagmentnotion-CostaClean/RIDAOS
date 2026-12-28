import assert from 'node:assert/strict'
import test from 'node:test'
import { calculateDtiOrder } from '../supabase/functions/_shared/dtiCommerce.mjs'
import {
  calculateDtiAdaptationRate,
  calculateDtiInnuroPrice,
  getDtiCutoffStatus,
  getDtiPreparationPlan,
} from '../src/config/pricing/dtiInnuroPricing.mjs'
import { calculateCartGrossTotals } from '../src/features/cart/utils/cartGrossTotals.mjs'
import { getCartShippingMethods, resolveCartShippingMethod } from '../src/features/cart/utils/cartShipping.mjs'
import { migrateLegacyDtiCartState } from '../src/features/cart/utils/migrateLegacyDtiCart.mjs'
import { buildCartSummary } from '../src/features/cart/utils/cartPricing.ts'

test('DTI price is 15 EUR per meter with VAT included and a one-meter minimum', () => {
  assert.deepEqual(calculateDtiInnuroPrice(1), {
    meters: 1,
    valid: true,
    unitPrice: 15,
    net: 12.4,
    vatIncluded: 2.6,
    total: 15,
  })
  assert.equal(calculateDtiInnuroPrice(2.5).total, 37.5)
  assert.equal(calculateDtiInnuroPrice(0.9).valid, false)
})

test('adaptation rate is 35 EUR per hour plus 21 percent VAT', () => {
  assert.deepEqual(calculateDtiAdaptationRate(2), { hours: 2, net: 70, vat: 14.7, total: 84.7 })
})

test('preparation lead times change at 5 and 10 meter boundaries', () => {
  assert.equal(getDtiPreparationPlan(5).label, '48 horas laborables')
  assert.equal(getDtiPreparationPlan(5.1).label, '3 días laborables')
  assert.equal(getDtiPreparationPlan(10).label, '3 días laborables')
  assert.equal(getDtiPreparationPlan(10.1).label, 'Plazo bajo consulta')
})

test('18:30 cutoff follows Europe/Madrid local time across daylight saving', () => {
  assert.equal(getDtiCutoffStatus(new Date('2026-01-15T17:29:00Z')).afterCutoff, false)
  assert.equal(getDtiCutoffStatus(new Date('2026-01-15T17:30:00Z')).afterCutoff, true)
  assert.equal(getDtiCutoffStatus(new Date('2026-07-15T16:30:00Z')).afterCutoff, true)
})

test('cart keeps DTI and peninsular delivery prices gross with VAT included', () => {
  const totals = calculateCartGrossTotals(
    [{ pricing: { total: 15, vatIncluded: true } }],
    { price: 5, vatIncluded: true },
    0,
  )

  assert.deepEqual(totals, { subtotal: 15, taxes: 3.47, total: 20 })
})

test('empty cart has zero products, shipping, VAT and total; one DTI meter totals 20 EUR with delivery', () => {
  const empty = buildCartSummary({ items: [], shippingMethod: 'standard', couponCode: '' })
  assert.deepEqual({ subtotal: empty.subtotal, shipping: empty.shipping.price, taxes: empty.taxes, total: empty.total }, {
    subtotal: 0, shipping: 0, taxes: 0, total: 0,
  })

  const oneMeter = buildCartSummary({
    items: [{
      id: 'dti-1m-test', productType: 'dtf', productName: 'DTI Innuro por metro', lineQuantity: 1,
      configuration: { meters: 1 }, artwork: { fileName: 'art.png' },
      pricing: { subtotal: 15, extras: 0, total: 15, vatIncluded: true },
    }],
    shippingMethod: 'standard',
    couponCode: '',
  })
  assert.equal(oneMeter.subtotal, 15)
  assert.equal(oneMeter.shipping.price, 5)
  assert.equal(oneMeter.total, 20)
})

test('unsupported DTI coupon is excluded from the visible estimate while the existing coupon calculation stays available', () => {
  const dtiItem = {
    id: 'dti-four-meters-test', productType: 'dtf', productName: 'DTI Innuro por metro', lineQuantity: 1,
    configuration: { meters: 4 }, artwork: { fileName: 'art.png' },
    pricing: { subtotal: 60, extras: 0, total: 60, vatIncluded: true },
  }
  const dtiWithoutCoupon = buildCartSummary({ items: [dtiItem], shippingMethod: 'standard', couponCode: 'RIDAOS10', couponsEnabled: false })
  const nonDtiItem = { ...dtiItem, id: 'legacy-catalog-item', productType: 'vinyl', productName: 'Vinilo impreso' }
  const existingCouponCalculation = buildCartSummary({ items: [nonDtiItem], shippingMethod: 'standard', couponCode: 'RIDAOS10' })

  assert.equal(dtiWithoutCoupon.coupon, null)
  assert.equal(dtiWithoutCoupon.couponDiscount, 0)
  assert.equal(dtiWithoutCoupon.total, 65)
  assert.equal(existingCouponCalculation.couponDiscount, 6)
  assert.equal(existingCouponCalculation.total, 62.35)
})

test('cart still adds VAT to legacy exclusive items without charging VAT twice on delivery', () => {
  const totals = calculateCartGrossTotals(
    [{ pricing: { total: 100 } }],
    { price: 5, vatIncluded: true },
    0,
  )

  assert.deepEqual(totals, { subtotal: 100, taxes: 21.87, total: 126 })
})

test('DTI Innuro shipping is 5 EUR gross while existing catalog shipping options stay intact', () => {
  const dtiMethods = getCartShippingMethods([{ productName: 'DTI Innuro por metro' }])
  const otherMethods = getCartShippingMethods([{ productName: 'Vinilo por metro' }])

  assert.deepEqual(dtiMethods.map(({ id }) => id), ['pickup', 'standard'])
  assert.equal(resolveCartShippingMethod('standard', [{ productName: 'DTI Innuro por metro' }]).price, 5)
  assert.deepEqual(otherMethods.map(({ id, price }) => [id, price]), [
    ['pickup', 0],
    ['standard', 6.9],
    ['express', 14.9],
  ])
  assert.equal(resolveCartShippingMethod('express', [{ productName: 'DTI Innuro por metro' }]).id, 'standard')
})

test('mixed baskets keep DTI shipping inclusive and preserve the other catalog shipping rate', () => {
  const items = [
    { productName: 'DTI Innuro por metro', pricing: { total: 15, vatIncluded: true } },
    { productName: 'Vinilo por metro', pricing: { total: 100 } },
  ]
  const shipping = resolveCartShippingMethod('standard', items)
  const totals = calculateCartGrossTotals(items, shipping, 0)

  assert.equal(shipping.price, 11.9)
  assert.equal(shipping.includedPrice, 5)
  assert.equal(shipping.taxablePrice, 6.9)
  assert.deepEqual(totals, { subtotal: 115, taxes: 25.92, total: 149.35 })
  assert.equal(resolveCartShippingMethod('express', items).price, 19.9)
})

test('approved DTI plus Sticker Lab basket has one 5 EUR gross shipment after every line is ready', () => {
  const items = [
    {
      id: 'dti-seven-meters', productType: 'dtf', productName: 'DTI Innuro por metro',
      configuration: { meters: 7 }, pricing: { subtotal: 105, extras: 0, total: 105, vatIncluded: true },
    },
    {
      id: 'sticker-100-pack', productType: 'accessory', catalogEntryId: 'pegatina-sin-laminar',
      productName: 'Pegatinas personalizadas', pricing: { subtotal: 45, extras: 0, total: 45, vatIncluded: true },
    },
  ]
  const methods = getCartShippingMethods(items)
  const shipping = resolveCartShippingMethod('standard', items)
  const totals = calculateCartGrossTotals(items, shipping, 0)

  assert.deepEqual(methods.map(({ id }) => id), ['pickup', 'standard'])
  assert.equal(shipping.price, 5)
  assert.equal(shipping.vatIncluded, true)
  assert.equal(shipping.includedPrice, 5)
  assert.equal(shipping.taxablePrice, 0)
  assert.match(shipping.eta, /todas las líneas \(hasta 3 días laborables\)/)
  assert.match(shipping.description, /un único porte.*5 € IVA incluido/i)
  assert.deepEqual(totals, { subtotal: 150, taxes: 26.9, total: 155 })
  assert.equal(resolveCartShippingMethod('express', items).id, 'standard')

  const longRun = resolveCartShippingMethod('standard', [
    { ...items[0], configuration: { meters: 12 } },
    items[1],
  ])
  assert.match(longRun.eta, /plazo bajo consulta/)
})

test('DTI and Sticker Lab pickup is free and waits for all product lines', () => {
  const shipping = resolveCartShippingMethod('pickup', [
    { productName: 'DTI Innuro por metro', configuration: { meters: 3 } },
    { catalogEntryId: 'pegatina-sin-laminar', productName: 'Pegatinas personalizadas' },
  ])
  assert.equal(shipping.price, 0)
  assert.match(shipping.eta, /todas las líneas \(48 horas laborables\)/)
})

test('persisted pre-V1.6 DTI carts migrate to current gross price and shipping rules', () => {
  const legacyItem = {
    id: 'dtf-legacy-1',
    lineQuantity: 1,
    productType: 'dtf',
    productName: 'DTI por metro',
    configuration: { meters: 2, quality: 'premium', urgency: 'express', extras: ['express'] },
    pricing: { unitPrice: 16.67, subtotal: 33.34, extras: 8, total: 41.34 },
    artwork: { fileName: 'art.pdf' },
  }
  const migrated = migrateLegacyDtiCartState({ items: [legacyItem], shippingMethod: 'express' })
  const item = migrated.items[0]
  const shipping = resolveCartShippingMethod(migrated.shippingMethod, migrated.items)
  const totals = calculateCartGrossTotals(migrated.items, shipping, 0)

  assert.equal(item.productName, 'DTI Innuro por metro')
  assert.equal(item.pricing.total, 30)
  assert.equal(item.pricing.vatIncluded, true)
  assert.deepEqual(item.configuration.summary, [
    'Producto: DTI Innuro',
    'Metraje: 2 m',
    'Ancho útil: 55 cm',
    'Archivo: art.pdf',
  ])
  assert.equal(migrated.shippingMethod, 'standard')
  assert.equal(shipping.price, 5)
  assert.deepEqual(totals, { subtotal: 30, taxes: 6.07, total: 35 })
})

test('DTI client and server agree on the minimum and tenth-meter increments', () => {
  for (const meters of [0, 0.9, 1, 1.1, 1.15, 5, 5.1, 10, 10.1]) {
    let serverValid = true
    try { calculateDtiOrder({ meters, shippingMethod: 'pickup' }) } catch { serverValid = false }
    assert.equal(calculateDtiInnuroPrice(meters).valid, serverValid, String(meters))
  }
})
