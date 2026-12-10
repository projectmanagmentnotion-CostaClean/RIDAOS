import test from 'node:test'
import assert from 'node:assert/strict'
import { createDtiEmailProvider } from '../supabase/functions/_shared/dtiNotificationWorker.mjs'

const idempotencyKey = 'dti:8cfdf97c-4e16-4e9c-9f66-f1616dd0e19b:order_received'

test('Brevo adapter implements the neutral send contract and stable provider UUID', async () => {
  let request
  const provider = createDtiEmailProvider({
    provider: 'brevo',
    apiKey: 'test-key',
    from: 'qa@ridaosprint.com',
    fetchImpl: async (url, options) => {
      request = { url, options }
      return new Response(null, { status: 201 })
    },
  })
  const message = { to: 'customer@example.invalid', subject: 'Pedido recibido', html: '<p>Hola</p>', text: 'Hola', idempotencyKey }
  assert.deepEqual(await provider.send(message), { ok: true })
  assert.equal(request.url, 'https://api.brevo.com/v3/smtp/email')
  assert.equal(request.options.headers['api-key'], 'test-key')
  assert.equal(request.options.headers['idempotency-key'], undefined)
  const body = JSON.parse(request.options.body)
  assert.deepEqual(body.to, [{ email: message.to }])
  assert.equal(body.to[0].contactPixelTrackingConsent, undefined)
  assert.deepEqual(body.sender, { email: 'qa@ridaosprint.com' })
  assert.equal(body.textContent, message.text)
  assert.equal(body.headers.idempotencyKey !== undefined, true)
  assert.deepEqual(body.tags, [body.headers.idempotencyKey])
  assert.match(body.headers.idempotencyKey, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
  assert.equal(body.headers.idempotencyKey, (await provider.send(message), JSON.parse(request.options.body).headers.idempotencyKey))
  assert.doesNotMatch(request.options.body, /private-file|token|artworkUrl/i)
})

test('Brevo adapter can explicitly anonymize tracking for a selected email flow', async () => {
  let request
  const provider = createDtiEmailProvider({
    provider: 'brevo', apiKey: 'test-key', from: 'qa@ridaosprint.com', anonymousTracking: true,
    fetchImpl: async (url, options) => { request = { url, options }; return new Response(null, { status: 201 }) },
  })
  await provider.send({ to: 'recipient@example.invalid', subject: 'Test', text: 'Test', idempotencyKey })
  const body = JSON.parse(request.options.body)
  assert.deepEqual(body.to, [{ email: 'recipient@example.invalid', contactPixelTrackingConsent: false }])
})

test('Brevo sender identity supports a display name and reply-to through documented body fields', async () => {
  let request
  const provider = createDtiEmailProvider({
    provider: 'brevo', apiKey: 'test-key', from: 'pedidos@ridaosprint.com',
    senderName: 'RIDAOS PRINT', replyTo: 'pedidos@ridaosprint.com',
    fetchImpl: async (url, options) => { request = { url, options }; return new Response(null, { status: 201 }) },
  })
  await provider.send({ to: 'recipient@example.invalid', subject: 'Test', text: 'Test', html: '<p>Test</p>', idempotencyKey })
  const body = JSON.parse(request.options.body)
  assert.deepEqual(body.sender, { email: 'pedidos@ridaosprint.com', name: 'RIDAOS PRINT' })
  assert.deepEqual(body.replyTo, { email: 'pedidos@ridaosprint.com' })
})

test('Brevo sandbox mode is explicit and marks the request as no-delivery', async () => {
  let request
  const provider = createDtiEmailProvider({
    provider: 'brevo', apiKey: 'test-key', from: 'qa@ridaosprint.com', sandbox: true,
    fetchImpl: async (url, options) => { request = { url, options }; return new Response(null, { status: 201 }) },
  })
  assert.deepEqual(await provider.send({ to: 'qa@example.invalid', subject: 'Sandbox', text: 'Synthetic', idempotencyKey }), { ok: true })
  assert.equal(JSON.parse(request.options.body).headers['X-Sib-Sandbox'], 'drop')
})

test('Brevo adapter classifies permanent and retryable responses without exposing provider text', async () => {
  const makeProvider = (status) => createDtiEmailProvider({
    provider: 'brevo', apiKey: 'test-key', from: 'qa@ridaosprint.com',
    fetchImpl: async () => new Response('private provider response', { status }),
  })
  assert.deepEqual(await makeProvider(400).send({ idempotencyKey }), { ok: false, permanent: true })
  assert.deepEqual(await makeProvider(429).send({ idempotencyKey }), { ok: false, retryable: true })
  const unavailable = await makeProvider(503).send({ idempotencyKey })
  assert.equal(unavailable.ok, false)
  assert.equal(unavailable.uncertain, true)
  assert.match(unavailable.reconciliationKey, /^[0-9a-f-]{36}$/)
  const duplicate = createDtiEmailProvider({
    provider: 'brevo', apiKey: 'test-key', from: 'qa@ridaosprint.com',
    fetchImpl: async () => Response.json({ code: 'duplicate_parameter', message: 'duplicate' }, { status: 400 }),
  })
  const duplicateResult = await duplicate.send({ idempotencyKey })
  assert.equal(duplicateResult.ok, false)
  assert.equal(duplicateResult.uncertain, true)
  assert.match(duplicateResult.reconciliationKey, /^[0-9a-f-]{36}$/)
})

test('network loss after a possible Brevo acceptance returns an operator correlation key', async () => {
  let accepted = false
  const provider = createDtiEmailProvider({
    provider: 'brevo', apiKey: 'test-key', from: 'qa@ridaosprint.com',
    fetchImpl: async () => { accepted = true; throw new Error('connection lost after upstream acceptance') },
  })
  const result = await provider.send({ idempotencyKey })
  assert.equal(accepted, true)
  assert.equal(result.ok, false)
  assert.equal(result.uncertain, true)
  assert.match(result.reconciliationKey, /^[0-9a-f-]{36}$/)
})

test('provider factory rejects unsupported providers and incomplete credentials', () => {
  assert.throws(() => createDtiEmailProvider({ provider: 'unknown', apiKey: 'x', from: 'x@example.invalid' }), /Unsupported/)
  assert.throws(() => createDtiEmailProvider({ provider: 'brevo', apiKey: '', from: 'x@example.invalid' }), /configuration/)
})
