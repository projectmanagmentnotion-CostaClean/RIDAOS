import assert from 'node:assert/strict'
import test from 'node:test'
import { getDtiPaymentResultMessage } from '../src/features/dtf/dtiPaymentResult.mjs'

test('only a succeeded PaymentIntent is described as confirmed', () => {
  assert.equal(getDtiPaymentResultMessage({ paymentIntent: { status: 'succeeded' } }).kind, 'succeeded')
})

test('processing and additional action are not reported as paid', () => {
  assert.equal(getDtiPaymentResultMessage({ paymentIntent: { status: 'processing' } }).kind, 'processing')
  assert.equal(getDtiPaymentResultMessage({ paymentIntent: { status: 'requires_action' } }).kind, 'requires_action')
})

test('missing method, canceled, missing intent, and provider errors are not reported as confirmed', () => {
  for (const result of [
    { paymentIntent: { status: 'requires_payment_method' } },
    { paymentIntent: { status: 'canceled' } },
    {},
    null,
  ]) {
    assert.equal(getDtiPaymentResultMessage(result).kind, 'not_confirmed')
  }
  assert.deepEqual(getDtiPaymentResultMessage({ error: { message: 'Card validation failed' } }), {
    kind: 'error',
    message: 'Card validation failed',
  })
})
