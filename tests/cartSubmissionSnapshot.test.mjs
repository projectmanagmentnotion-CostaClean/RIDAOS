import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { createCartSubmissionSnapshot, isCartSubmissionSnapshotCurrent } from '../src/features/cart/utils/cartSubmissionSnapshot.mjs'

const checkout = await readFile(new URL('../src/pages/Checkout.tsx', import.meta.url), 'utf8')

test('checkout snapshot detects immutable cart, delivery and coupon changes', () => {
  const items = [{ id: 'demo-line', lineQuantity: 1 }]
  const snapshot = createCartSubmissionSnapshot({ items, shippingMethod: 'pickup', couponCode: '' })

  assert.equal(isCartSubmissionSnapshotCurrent(snapshot, { items, shippingMethod: 'pickup', couponCode: '' }), true)
  assert.equal(isCartSubmissionSnapshotCurrent(snapshot, { items: [...items], shippingMethod: 'pickup', couponCode: '' }), false)
  assert.equal(isCartSubmissionSnapshotCurrent(snapshot, { items, shippingMethod: 'standard', couponCode: '' }), false)
  assert.equal(isCartSubmissionSnapshotCurrent(snapshot, { items, shippingMethod: 'pickup', couponCode: 'changed' }), false)
  assert.throws(() => createCartSubmissionSnapshot(null), /cart state is required/)
})

test('checkout checks the snapshot before local order creation and preserves a changed cart after save', () => {
  assert.match(checkout, /await verifyCommerceCartPricingBeforeLocalOrder\([\s\S]*?\r?\n      \}\)\r?\n      ensureCartUnchanged\(\)/)
  assert.match(checkout, /const savedCustomer = await upsertCustomerProfile\(customer\)\r?\n      ensureCartUnchanged\(\)\r?\n      const normalizedItems/)
  assert.match(checkout, /if \(!cartChangedDuringSave\) clearCart\(\)/)
  assert.match(checkout, /El carrito cambió durante el guardado y se conserva para que lo revises/)
})
