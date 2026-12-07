import test from 'node:test'
import assert from 'node:assert/strict'
import { restoreDtiGuestOrderAccess } from '../src/features/dtf/dtiGuestOrderAccess.mjs'

const access = { orderId: '00000000-0000-4000-8000-000000000001', token: 'x'.repeat(48), itemId: 'cart-line-1' }
const stored = JSON.stringify(access)

test('restores a saved guest order after the cart was reset', () => {
  assert.deepEqual(restoreDtiGuestOrderAccess(stored, undefined), access)
})

test('restores a saved guest order when its cart line is still active', () => {
  assert.deepEqual(restoreDtiGuestOrderAccess(stored, 'cart-line-1'), access)
})

test('does not attach a prior guest order to a different cart line', () => {
  assert.equal(restoreDtiGuestOrderAccess(stored, 'cart-line-2'), null)
})

test('rejects malformed or incomplete session storage without exposing it', () => {
  assert.equal(restoreDtiGuestOrderAccess('{broken', undefined), null)
  assert.equal(restoreDtiGuestOrderAccess(JSON.stringify({ ...access, token: 'short' }), undefined), null)
  assert.equal(restoreDtiGuestOrderAccess(null, undefined), null)
})
