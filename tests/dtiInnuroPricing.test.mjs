import assert from 'node:assert/strict'
import test from 'node:test'
import {
  calculateDtiAdaptationRate,
  calculateDtiInnuroPrice,
  getDtiCutoffStatus,
  getDtiPreparationPlan,
} from '../src/config/pricing/dtiInnuroPricing.mjs'
import { calculateCartGrossTotals } from '../src/features/cart/utils/cartGrossTotals.mjs'
import { getCartShippingMethods, resolveCartShippingMethod } from '../src/features/cart/utils/cartShipping.mjs'
import { migrateCartStorageState } from '../src/features/cart/utils/cartStorageMigration.mjs'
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
  )

  assert.deepEqual(totals, { subtotal: 15, taxes: 3.47, total: 20 })
})

test('empty cart has zero products, shipping, VAT and total; one DTI meter totals 20 EUR with delivery', () => {
  const empty = buildCartSummary({ items: [], shippingMethod: 'standard' })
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
  })
  assert.equal(oneMeter.subtotal, 15)
  assert.equal(oneMeter.shipping.price, 5)
  assert.equal(oneMeter.total, 20)
})

test('cart totals expose no unapproved or legacy coupon discount', () => {
  const item = {
    id: 'catalog-coupon-test', productType: 'print', productName: 'Producto de catálogo', lineQuantity: 1,
    configuration: {}, artwork: { fileName: 'art.pdf' },
    pricing: { subtotal: 100, extras: 0, total: 100, vatIncluded: false },
  }
  const summary = buildCartSummary({ items: [item], shippingMethod: 'pickup' })

  assert.equal('coupon' in summary, false)
  assert.equal('couponDiscount' in summary, false)
  assert.equal(summary.total, 121)
})

test('cart still adds VAT to legacy exclusive items without charging VAT twice on delivery', () => {
  const totals = calculateCartGrossTotals(
    [{ pricing: { total: 100 } }],
    { price: 5, vatIncluded: true },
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
  const totals = calculateCartGrossTotals(items, shipping)

  assert.equal(shipping.price, 11.9)
  assert.equal(shipping.includedPrice, 5)
  assert.equal(shipping.taxablePrice, 6.9)
  assert.deepEqual(totals, { subtotal: 115, taxes: 25.92, total: 149.35 })
  assert.equal(resolveCartShippingMethod('express', items).price, 19.9)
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
  const totals = calculateCartGrossTotals(migrated.items, shipping)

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

test('cart storage migration removes legacy coupon data while preserving the cart', () => {
  const item = { id: 'preserved-item', productName: 'Producto guardado' }
  const migrated = migrateCartStorageState({ items: [item], shippingMethod: 'standard', couponCode: 'RIDAOS10' }, 2)

  assert.deepEqual(migrated, { items: [item], shippingMethod: 'standard' })
})
