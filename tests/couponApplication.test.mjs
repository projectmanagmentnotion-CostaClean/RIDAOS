import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { resolveCouponApplication } from '../src/features/cart/utils/couponApplication.mjs'

const coupons = [
  { code: 'RIDAOS10', label: 'Descuento lanzamiento', kind: 'percent', value: 10, minSubtotal: 60 },
  { code: 'MUESTRA5', label: 'Credito de muestra', kind: 'fixed', value: 5, minSubtotal: 25 },
]
function resolveCoupon(code, subtotal) {
  const coupon = coupons.find((entry) => entry.code === code && subtotal >= entry.minSubtotal) ?? null
  if (!coupon) return { coupon: null, discount: 0 }
  return { coupon, discount: coupon.kind === 'percent' ? subtotal * coupon.value / 100 : Math.min(coupon.value, subtotal) }
}

test('coupon application clears an empty request and rejects an unknown code', () => {
  assert.deepEqual(resolveCouponApplication({ code: '  ', subtotal: 100, coupons, resolveCoupon }), { status: 'clear' })
  assert.deepEqual(resolveCouponApplication({ code: 'NOEXISTE', subtotal: 100, coupons, resolveCoupon }), { status: 'invalid' })
})

test('coupon application reports the configured minimum and does not resolve a below-minimum code', () => {
  let resolutionCalls = 0
  const outcome = resolveCouponApplication({
    code: ' muestra5 ', subtotal: 24.99, coupons,
    resolveCoupon: (...args) => { resolutionCalls += 1; return resolveCoupon(...args) },
  })
  assert.deepEqual(outcome, { status: 'minimum', code: 'MUESTRA5', minSubtotal: 25 })
  assert.equal(resolutionCalls, 0)
})

test('coupon application returns only the amount produced by the configured pricing resolver', () => {
  assert.deepEqual(resolveCouponApplication({ code: 'ridaos10', subtotal: 80, coupons, resolveCoupon }), {
    status: 'applied', code: 'RIDAOS10', label: 'Descuento lanzamiento', discount: 8,
  })
  assert.deepEqual(resolveCouponApplication({
    code: 'MUESTRA5', subtotal: 25, coupons,
    resolveCoupon: () => ({ coupon: null, discount: 0 }),
  }), { status: 'unavailable', code: 'MUESTRA5' })
})

test('cart mutates its saved coupon only for a valid result or an explicit clear', async () => {
  const source = await readFile(new URL('../src/pages/Carrito.tsx', import.meta.url), 'utf8')
  const handler = source.match(/const handleApplyCoupon = \(\) => \{([\s\S]*?)\n  \}/)?.[1] ?? ''
  assert.match(handler, /application\.status === 'clear'[\s\S]*?setCouponCode\(''\)/)
  assert.match(handler, /application\.status === 'invalid'[\s\S]*?return/)
  assert.match(handler, /application\.status === 'minimum'[\s\S]*?return/)
  assert.match(handler, /application\.status === 'unavailable'[\s\S]*?return/)
  assert.match(handler, /setCouponCode\(application\.code\)/)
  assert.match(source, /coupons:\s*CART_COUPONS,[\s\S]*?resolveCoupon,/)
})

