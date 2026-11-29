import assert from 'node:assert/strict'
import test from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { DtiPaymentFeedback } from '../src/features/dtf/DtiPaymentFeedback.mjs'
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

test('payment result feedback renders each simulated state as an accessible checkout status', () => {
  const scenarios = [
    { result: { paymentIntent: { status: 'succeeded' } }, kind: 'succeeded' },
    { result: { paymentIntent: { status: 'processing' } }, kind: 'processing' },
    { result: { paymentIntent: { status: 'requires_action' } }, kind: 'requires_action' },
    { result: { paymentIntent: { status: 'requires_payment_method' } }, kind: 'not_confirmed' },
    { result: { paymentIntent: { status: 'canceled' } }, kind: 'not_confirmed' },
    { result: { error: { message: 'Error de prueba' } }, kind: 'error' },
  ]

  for (const { result, kind } of scenarios) {
    const feedback = getDtiPaymentResultMessage(result)
    assert.equal(feedback.kind, kind)
    const markup = renderToStaticMarkup(createElement(DtiPaymentFeedback, { message: feedback.message }))
    assert.match(markup, /^<p class="inline-notice" role="status">/)
    assert.ok(markup.includes(feedback.message))
  }
})
