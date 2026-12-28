import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const source = await readFile(new URL('../src/features/cart/components/CartDrawer.tsx', import.meta.url), 'utf8')

test('cart drawer presents the shared calculated breakdown and does not add a second pricing formula', () => {
  assert.match(source, /const summary = useCartSummary\(\{ couponsEnabled: !isDtiCart\(items\) \}\)/)
  assert.match(source, /formatCurrency\(summary\.subtotal\)/)
  assert.match(source, /summary\.shipping\.label/)
  assert.match(source, /summary\.shipping\.price/)
  assert.match(source, /summary\.couponDiscount/)
  assert.match(source, /formatCurrency\(summary\.taxes\)/)
  assert.match(source, /formatCurrency\(summary\.total\)/)
  assert.doesNotMatch(source, /calculate.*Pricing/)
})

test('drawer marks the total as an estimate and delivery time as a separate detail', () => {
  assert.match(source, /summary\.shipping\.eta/)
  assert.match(source, /Este resumen es estimado hasta el checkout/)
  assert.match(source, /aria-live="polite"/)
})
