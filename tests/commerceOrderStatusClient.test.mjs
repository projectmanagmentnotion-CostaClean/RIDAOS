import assert from 'node:assert/strict'
import test from 'node:test'
import { createCommerceOrderStatusClient } from '../src/features/account/commerceOrderStatusClient.mjs'

const supabaseUrl = 'https://uzldkpnenmfjfwqfkhre.supabase.co'
const anonKey = 'sb_publishable_ridaos_commerce_qa'
const orderId = '00000000-0000-4000-8000-000000000001'
const token = 'c'.repeat(64)
const order = {
  orderId, createdAt: '2026-12-28T12:00:00.000Z', status: 'awaiting_artwork', paymentStatus: 'unpaid',
  currency: 'EUR', totalCents: 6500, shippingMethod: 'standard', shippingCents: 500,
  lines: [
    { lineKey: 'dti-1', productId: 'dtf-metro', configuration: { meters: 1 }, quantity: 1, totalCents: 1500, preparationWorkingDays: 2, status: 'awaiting_artwork', artworkVersions: [] },
    { lineKey: 'stickers-1', productId: 'pegatina-sin-laminar', configuration: { quantity: '100', shape: 'square', widthCm: '8', heightCm: '8', finish: 'matte', additionalDesigns: '0', adaptation: 'none' }, quantity: 1, totalCents: 4500, preparationWorkingDays: 2, status: 'awaiting_artwork', artworkVersions: [
      { versionId: '00000000-0000-4000-8000-000000000003', version: 1, format: 'PNG', validation: 'passed', uploadedAt: '2026-12-28T12:01:00.000Z', acceptedAt: null },
    ] },
  ],
}

test('Commerce order status client is limited to the exact QA project and local Supabase', () => {
  assert.throws(() => createCommerceOrderStatusClient({ supabaseUrl: 'https://cvpagedrlculkqvvwxvu.supabase.co', anonKey }), /QA project/)
  assert.throws(() => createCommerceOrderStatusClient({ supabaseUrl: `${supabaseUrl}.evil.invalid`, anonKey }), /QA project/)
  assert.throws(() => createCommerceOrderStatusClient({ supabaseUrl, anonKey: 'sb_secret_do_not_use' }), /non-privileged/)
  assert.doesNotThrow(() => createCommerceOrderStatusClient({ supabaseUrl: 'http://localhost:54321', anonKey }))
})

test('Guest order status stays in a header, omits cookies, and validates a minimal summary', async () => {
  let captured
  const client = createCommerceOrderStatusClient({
    supabaseUrl, anonKey,
    fetchImpl: async (url, options) => {
      captured = { url: String(url), options }
      return new Response(JSON.stringify({ order }), { status: 200 })
    },
  })
  assert.deepEqual(await client.getOrder({ orderId, guestAccessToken: token }), order)
  assert.equal(captured.url, `${supabaseUrl}/functions/v1/commerce-order-status?orderId=${orderId}`)
  assert.equal(captured.options.headers['x-commerce-order-token'], token)
  assert.equal(captured.options.headers.authorization, undefined)
  assert.equal(captured.options.credentials, 'omit')
  assert.equal(captured.options.cache, 'no-store')
  assert.equal(JSON.stringify(order).includes('storagePath'), false)
  assert.equal(JSON.stringify(order).includes('customerEmail'), false)
})

test('Account order listing requires bearer authorization and does not send guest credentials', async () => {
  let captured
  const client = createCommerceOrderStatusClient({
    supabaseUrl, anonKey,
    fetchImpl: async (_url, options) => {
      captured = options
      return new Response(JSON.stringify({ orders: [order] }), { status: 200 })
    },
  })
  assert.deepEqual(await client.listOrders({ authorization: `Bearer ${'s'.repeat(30)}` }), [order])
  assert.equal(captured.headers.authorization, `Bearer ${'s'.repeat(30)}`)
  assert.equal(captured.headers['x-commerce-order-token'], undefined)
  assert.throws(() => client.listOrders({}), /Inicia sesión/)
})

test('Commerce order status rejects mixed credentials and maps safe server errors', async () => {
  const client = createCommerceOrderStatusClient({ supabaseUrl, anonKey, fetchImpl: async () => new Response(JSON.stringify({ error: 'order_not_found', secret: 'private' }), { status: 404 }) })
  await assert.rejects(client.getOrder({ orderId, guestAccessToken: token, authorization: `Bearer ${'s'.repeat(30)}` }), /sesión de cuenta/)
  await assert.rejects(client.getOrder({ orderId, guestAccessToken: token }), (error) => error.message === 'No se encontró el pedido o no tienes acceso a él.')
})

test('Commerce order status client fails closed on forged totals or unexpected storage fields', async () => {
  const client = createCommerceOrderStatusClient({
    supabaseUrl, anonKey,
    fetchImpl: async () => new Response(JSON.stringify({ order: { ...order, storagePath: 'private/path' } }), { status: 200 }),
  })
  await assert.rejects(client.getOrder({ orderId, guestAccessToken: token }), /campos de pedido no válidos/)
})
