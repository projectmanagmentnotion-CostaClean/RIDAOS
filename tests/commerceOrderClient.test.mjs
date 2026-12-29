import assert from 'node:assert/strict'
import test from 'node:test'
import { createCommerceGuestRecoveryKey, createCommerceOrderClient } from '../src/features/cart/utils/commerceOrderClient.mjs'

const supabaseUrl = 'https://uzldkpnenmfjfwqfkhre.supabase.co'
const anonKey = 'sb_publishable_ridaos_commerce_qa'
const recoveryKey = 'a'.repeat(64)
const idempotencyKey = '987c0e8a-b874-46e8-ace7-bd1f6c30e091'
const customer = { name: 'Cliente QA', email: 'cliente@example.invalid', phone: '+34 600 000 000', role: 'admin', marketingConsent: true }
const billing = { type: 'personal', personName: 'Cliente QA', companyName: '', taxId: '', address: { line1: 'Carrer Exemple 1', city: 'Barcelona', province: 'Barcelona', postalCode: '08013', countryCode: 'ES' } }
const dti = { id: 'line-dti', catalogEntryId: 'dtf-metro', lineQuantity: 1, configuration: { meters: '1' }, artwork: { fileName: 'not-sent.png', file: { size: 12 } } }
const sticker = {
  id: 'line-sticker', catalogEntryId: 'pegatina-sin-laminar', lineQuantity: 1,
  configuration: { options: { quantity: '100', shape: 'square', widthCm: '8', heightCm: '8', finish: 'matte', additionalDesigns: '0', adaptation: 'none' } },
}
const success = {
  orderId: '00000000-0000-4000-8000-000000000001', status: 'awaiting_artwork', paymentStatus: 'unpaid',
  totalCents: 6500, currency: 'EUR', paymentEligible: false, idempotentReplay: false, guestAccessToken: 'c'.repeat(64),
}

function clientWithFetch(fetchImpl) {
  return createCommerceOrderClient({ supabaseUrl, anonKey, fetchImpl })
}

function input(overrides = {}) {
  return {
    items: [dti, sticker], customer, billing, shippingMethod: 'standard',
    shippingAddress: { line1: 'Carrer Exemple 1', city: 'Barcelona', province: 'Barcelona', postalCode: '08013', countryCode: 'ES' },
    termsAccepted: true, privacyAcknowledged: true, termsVersion: 'qa-terms-v1', privacyNoticeVersion: 'qa-privacy-v1', idempotencyKey, guestRecoveryKey: recoveryKey,
    ...overrides,
  }
}

test('Commerce order client is limited to the exact QA project and local Supabase', () => {
  assert.throws(() => createCommerceOrderClient({ supabaseUrl: 'https://cvpagedrlculkqvvwxvu.supabase.co', anonKey }), /QA project/)
  assert.throws(() => createCommerceOrderClient({ supabaseUrl: 'https://uzldkpnenmfjfwqfkhre.supabase.co.evil.invalid', anonKey }), /QA project/)
  assert.throws(() => createCommerceOrderClient({ supabaseUrl, anonKey: 'sb_secret_do_not_use' }), /non-privileged/)
  assert.doesNotThrow(() => createCommerceOrderClient({ supabaseUrl: 'http://127.0.0.1:54321', anonKey }))
})

test('Commerce order client sends only canonical cart fields with one approved shipment and no cookies', async () => {
  let captured
  const client = clientWithFetch(async (url, options) => {
    captured = { url, options, body: JSON.parse(options.body) }
    return new Response(JSON.stringify(success), { status: 201 })
  })
  const result = await client.submitOrder(input())
  assert.equal(captured.url, `${supabaseUrl}/functions/v1/commerce-orders`)
  assert.equal(captured.options.method, 'POST')
  assert.equal(captured.options.credentials, 'omit')
  assert.equal(captured.options.cache, 'no-store')
  assert.equal(captured.options.headers['idempotency-key'], idempotencyKey)
  assert.equal(captured.options.headers['x-commerce-recovery-key'], recoveryKey)
  assert.equal(captured.options.headers.authorization, undefined)
  assert.equal(captured.body.items.length, 2)
  assert.deepEqual(Object.keys(captured.body.items[0]).sort(), ['configuration', 'lineId', 'lineQuantity', 'productId'])
  assert.equal(captured.body.customer.email, customer.email)
  assert.deepEqual(Object.keys(captured.body.customer).sort(), ['email', 'name', 'phone'])
  assert.deepEqual(captured.body.legal, { termsAccepted: true, privacyAcknowledged: true, termsVersion: 'qa-terms-v1', privacyNoticeVersion: 'qa-privacy-v1' })
  assert.equal(captured.body.billing.role, undefined)
  assert.equal(JSON.stringify(captured.body).includes('not-sent.png'), false)
  assert.equal(result.totalCents, 6500)
  assert.equal(result.paymentStatus, 'unpaid')
  assert.equal(result.paymentEligible, false)
})

test('Commerce order client uses account authorization without guest recovery key', async () => {
  let headers
  const client = clientWithFetch(async (_url, options) => {
    headers = options.headers
    const { guestAccessToken: _ignored, ...ownerResponse } = success
    return new Response(JSON.stringify(ownerResponse), { status: 201 })
  })
  await client.submitOrder(input({ authorization: 'Bearer session-token-value-123456', guestRecoveryKey: undefined }))
  assert.equal(headers.authorization, 'Bearer session-token-value-123456')
  assert.equal(headers['x-commerce-recovery-key'], undefined)
})

test('Commerce order client rejects unknown coupons and missing guest recovery before the network', async () => {
  let calls = 0
  const client = clientWithFetch(async () => { calls += 1; return new Response(JSON.stringify(success)) })
  await assert.rejects(client.submitOrder(input({ couponApplied: true })), /cupón no validado/)
  await assert.rejects(client.submitOrder(input({ guestRecoveryKey: undefined })), /clave segura/)
  await assert.rejects(client.submitOrder(input({ termsVersion: '' })), /versiones legales explícitas/)
  assert.equal(calls, 0)
})

test('Commerce order client maps server errors to safe customer messages', async () => {
  const client = clientWithFetch(async () => new Response(JSON.stringify({ error: 'legal_configuration_required', detail: 'private server detail' }), { status: 503 }))
  await assert.rejects(client.submitOrder(input()), (error) => {
    assert.equal(error.message, 'El checkout todavía no tiene documentos legales aprobados configurados.')
    assert.equal(error.message.includes('private server detail'), false)
    return true
  })
})

test('Commerce order client rejects a response that claims a payment or returns an invalid guest token', async () => {
  const client = clientWithFetch(async () => new Response(JSON.stringify({ ...success, paymentStatus: 'paid' }), { status: 201 }))
  await assert.rejects(client.submitOrder(input()), /confirmación de pedido no válida/)
})

test('Commerce guest recovery keys use 32 cryptographically generated bytes', () => {
  const cryptoStub = { getRandomValues: (bytes) => { bytes.forEach((_value, index) => { bytes[index] = index }); return bytes } }
  assert.equal(createCommerceGuestRecoveryKey(cryptoStub), Array.from({ length: 32 }, (_value, index) => index.toString(16).padStart(2, '0')).join(''))
  assert.throws(() => createCommerceGuestRecoveryKey(null), /no está disponible/)
})
