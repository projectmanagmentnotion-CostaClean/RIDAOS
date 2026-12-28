import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const cartPage = await readFile(new URL('../src/pages/Carrito.tsx', import.meta.url), 'utf8')
const checkoutPage = await readFile(new URL('../src/pages/Checkout.tsx', import.meta.url), 'utf8')
const cartDrawer = await readFile(new URL('../src/features/cart/components/CartDrawer.tsx', import.meta.url), 'utf8')
const summaryPanel = await readFile(new URL('../src/features/cart/components/CartSummaryPanel.tsx', import.meta.url), 'utf8')

test('DTI cart, drawer and checkout suppress coupon calculation for their shared summary', () => {
  assert.match(cartPage, /useCartSummary\(\{ couponsEnabled: !dtiCheckoutCart \}\)/)
  assert.match(checkoutPage, /useCartSummary\(\{ couponsEnabled: !dtiOnly \}\)/)
  assert.match(cartDrawer, /useCartSummary\(\{ couponsEnabled: !isDtiCart\(items\) \}\)/)
})

test('DTI summary does not display a coupon line or coupon form', () => {
  assert.match(cartPage, /couponsEnabled=\{!dtiCheckoutCart\}/)
  assert.match(summaryPanel, /couponsEnabled \? <div className="summary-row">[\s\S]*Cupón/)
  assert.match(summaryPanel, /summary\.items\.length > 0 && couponsEnabled/)
})
