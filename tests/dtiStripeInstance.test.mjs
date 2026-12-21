import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { createStripeClientCache } from '../src/features/dtf/stripeClientCache.mjs'
import { canRequestDtiPaymentIntent } from '../src/features/dtf/dtiPaymentIntentGate.mjs'

const componentSource = await readFile(new URL('../src/features/dtf/DtiStripePayment.tsx', import.meta.url), 'utf8')
const checkoutSource = await readFile(new URL('../src/pages/Checkout.tsx', import.meta.url), 'utf8')

test('DTI PaymentIntent stays idle until an explicit request in test mode', () => {
  assert.equal(canRequestDtiPaymentIntent({ paymentRequested: false, modeConfigured: true, mode: 'test' }), false)
  assert.equal(canRequestDtiPaymentIntent({ paymentRequested: true, modeConfigured: false, mode: 'test' }), false)
  assert.equal(canRequestDtiPaymentIntent({ paymentRequested: true, modeConfigured: true, mode: 'test' }), true)
  assert.match(componentSource, /canRequestDtiPaymentIntent\(\{ paymentRequested, modeConfigured: dtiStripePaymentConfigured\(\), mode: mode \?\? undefined \}\)/)
  assert.match(componentSource, /onClick=\{\(\) => setPaymentRequested\(true\)\}/)
})

test('Stripe client cache shares one instance for Payment Element creation and confirmation', async () => {
  const getOrCreateStripe = createStripeClientCache()
  const stripeClient = { id: 'one-test-stripe-instance' }
  let createCount = 0
  const createClient = () => {
    createCount += 1
    return stripeClient
  }

  const elementsStripe = await getOrCreateStripe('pk_test_checkout', createClient)
  const confirmStripe = await getOrCreateStripe('pk_test_checkout', createClient)

  assert.equal(elementsStripe, confirmStripe)
  assert.equal(createCount, 1)
  assert.match(componentSource, /const getOrCreateStripeClient = createStripeClientCache<StripeClient>\(\)/)
  assert.match(componentSource, /stripeRef\.current = stripe/)
  assert.match(componentSource, /stripe\.confirmPayment\(\{ elements,/)
  assert.match(componentSource, /setConfirmationPending\(confirmation\.kind === 'succeeded' \|\| confirmation\.kind === 'processing'\)/)
  assert.match(componentSource, /disabled=\{!ready \|\| busy \|\| confirmationPending\}/)
  assert.doesNotMatch(componentSource, /const stripe = await getStripe\(\)\s*\n\s*const result = await stripe\.confirmPayment/)
})

test('Stripe client cache separates keys and retries a rejected load', async () => {
  const getOrCreateStripe = createStripeClientCache()
  const clients = new Map()
  const createClient = (key) => {
    const client = { key }
    clients.set(key, client)
    return client
  }

  assert.equal(await getOrCreateStripe('pk_test_a', createClient), clients.get('pk_test_a'))
  assert.equal(await getOrCreateStripe('pk_test_b', createClient), clients.get('pk_test_b'))
  assert.notEqual(clients.get('pk_test_a'), clients.get('pk_test_b'))

  let attempts = 0
  await assert.rejects(getOrCreateStripe('pk_test_retry', () => {
    attempts += 1
    throw new Error('temporary Stripe.js failure')
  }), /temporary Stripe.js failure/)
  const recoveredClient = { key: 'pk_test_retry' }
  assert.equal(await getOrCreateStripe('pk_test_retry', () => {
    attempts += 1
    return recoveredClient
  }), recoveredClient)
  assert.equal(attempts, 2)
})

test('Payment Element remounts when checkout switches to a different DTI order', () => {
  assert.match(checkoutSource, /<DtiStripePayment key=\{dtiOrderAccess\.orderId\}/)
  assert.match(checkoutSource, /dtiRemoteOrder\.order\.paymentStatus === 'paid'\s*\?/)
  assert.match(checkoutSource, /Pago de prueba confirmado en Stripe TEST; no se ha realizado ningún cobro real/)
})
