import assert from 'node:assert/strict'
import test from 'node:test'
import { canOpenCustomerDtiOrder } from '../src/features/dtf/dtiGuestOrderAccess.mjs'

test('customer DTI detail opens only for a valid order reference matching this session', () => {
  const orderId = 'c3b0d1b3-2b9f-4e16-9e83-591966e2ce34'
  assert.equal(canOpenCustomerDtiOrder(orderId, orderId), true)
  assert.equal(canOpenCustomerDtiOrder(orderId, '48fbcb69-cdbb-41fd-bde9-d8c71a0b02ad'), false)
  assert.equal(canOpenCustomerDtiOrder('not-an-order-id', orderId), false)
  assert.equal(canOpenCustomerDtiOrder(orderId, null), false)
})
