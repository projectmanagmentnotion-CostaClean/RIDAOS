import test from 'node:test'
import assert from 'node:assert/strict'
import { canRequestDtiPaymentIntent } from '../src/features/dtf/dtiPaymentIntentGate.mjs'

test('PaymentIntent requires an explicit user action and configured TEST or Live mode', () => {
  assert.equal(canRequestDtiPaymentIntent({ paymentRequested: true, modeConfigured: true, mode: 'test' }), true)
  assert.equal(canRequestDtiPaymentIntent({ paymentRequested: true, modeConfigured: true, mode: 'live' }), true)
  assert.equal(canRequestDtiPaymentIntent({ paymentRequested: false, modeConfigured: true, mode: 'test' }), false)
  assert.equal(canRequestDtiPaymentIntent({ paymentRequested: true, modeConfigured: false, mode: 'live' }), false)
  assert.equal(canRequestDtiPaymentIntent({ paymentRequested: true, modeConfigured: true, mode: 'production' }), false)
})
