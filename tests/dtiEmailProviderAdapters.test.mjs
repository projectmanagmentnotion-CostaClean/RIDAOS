import test from 'node:test'
import assert from 'node:assert/strict'
import { createBrevoDtiProvider, createDtiEmailProvider } from '../supabase/functions/_shared/dtiNotificationWorker.mjs'

const idempotencyKey = 'dti:8cfdf97c-4e16-4e9c-9f66-f1616dd0e19b:order_received'
const tokenUrl = 'https://api.brevo.com/realms/partner/oauth/token'
const accessToken = 'short-lived-test-token'
const tokenResponse = (scope = 'transactional.email:write') => Response.json({
  access_token: accessToken,
  token_type: 'Bearer',
  expires_in: 3600,
  scope,
}, { status: 200 })
const credentials = {
  provider: 'brevo',
  clientId: 'test-client-id',
  clientSecret: 'test-client-secret',
  from: 'qa@ridaosprint.com',
}
const message = { to: 'customer@example.invalid', subject: 'Pedido recibido', html: '<p>Hola</p>', text: 'Hola', idempotencyKey }

test('Brevo adapter requests only the approved M2M scope and uses a cached Bearer token', async () => {
  const requests = []
  const provider = createDtiEmailProvider({
    ...credentials,
    fetchImpl: async (url, options) => {
      requests.push({ url, options })
      if (url === tokenUrl) return tokenResponse()
      return new Response(null, { status: 201 })
    },
  })

  assert.deepEqual(await provider.send(message), { ok: true })
  assert.deepEqual(await provider.send(message), { ok: true })
  const tokenRequests = requests.filter((request) => request.url === tokenUrl)
  const emailRequests = requests.filter((request) => request.url !== tokenUrl)
  assert.equal(tokenRequests.length, 1)
  assert.equal(emailRequests.length, 2)
  const tokenRequest = tokenRequests[0]
  assert.equal(tokenRequest.options.method, 'POST')
  assert.equal(tokenRequest.options.headers['content-type'], 'application/x-www-form-urlencoded')
  const tokenBody = new URLSearchParams(tokenRequest.options.body)
  assert.equal(tokenBody.get('grant_type'), 'client_credentials')
  assert.equal(tokenBody.get('client_id'), credentials.clientId)
  assert.equal(tokenBody.get('client_secret'), credentials.clientSecret)
  assert.equal(tokenBody.get('scope'), 'transactional.email:write')

  const emailRequest = emailRequests[0]
  assert.equal(emailRequest.url, 'https://api.brevo.com/v3/smtp/email')
  assert.equal(emailRequest.options.headers.authorization, 'Bearer ' + accessToken)
  assert.equal('api-key' in emailRequest.options.headers, false)
  const body = JSON.parse(emailRequest.options.body)
  assert.deepEqual(body.to, [{ email: message.to }])
  assert.deepEqual(body.sender, { email: credentials.from })
  assert.equal(body.textContent, message.text)
  assert.equal(body.headers.idempotencyKey !== undefined, true)
  assert.deepEqual(body.tags, [body.headers.idempotencyKey])
  assert.match(body.headers.idempotencyKey, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
  assert.equal(body.headers.idempotencyKey, JSON.parse(emailRequests[1].options.body).headers.idempotencyKey)
  assert.doesNotMatch(emailRequest.options.body, /private-file|token|artworkUrl/i)
  assert.doesNotMatch(JSON.stringify(emailRequest.options.headers), /test-client-secret/)
})

test('Brevo adapter refreshes its cached token inside the expiry safety window', async () => {
  let now = Date.now()
  let tokenRequests = 0
  let emailRequests = 0
  const provider = createBrevoDtiProvider({
    clientId: credentials.clientId,
    clientSecret: credentials.clientSecret,
    from: credentials.from,
    now: () => now,
    fetchImpl: async (url) => {
      if (url === tokenUrl) {
        tokenRequests += 1
        return tokenResponse()
      }
      emailRequests += 1
      return new Response(null, { status: 201 })
    },
  })

  assert.deepEqual(await provider.send(message), { ok: true })
  now += 3_570_001
  assert.deepEqual(await provider.send(message), { ok: true })
  assert.equal(tokenRequests, 2)
  assert.equal(emailRequests, 2)
})

test('Brevo 401 invalidates only the rejected cached token and retries on the next outbox attempt', async () => {
  let tokenRequests = 0
  let emailRequests = 0
  const authorizations = []
  const provider = createBrevoDtiProvider({
    clientId: credentials.clientId,
    clientSecret: credentials.clientSecret,
    from: credentials.from,
    fetchImpl: async (url, options) => {
      if (url === tokenUrl) {
        tokenRequests += 1
        return Response.json({
          access_token: `short-lived-test-token-${tokenRequests}`,
          token_type: 'Bearer',
          expires_in: 3600,
          scope: 'transactional.email:write',
        }, { status: 200 })
      }
      emailRequests += 1
      authorizations.push(options.headers.authorization)
      return emailRequests === 1
        ? new Response('private expired-token response', { status: 401 })
        : new Response(null, { status: 201 })
    },
  })

  assert.deepEqual(await provider.send(message), { ok: false, retryable: true })
  assert.deepEqual(await provider.send(message), { ok: true })
  assert.equal(tokenRequests, 2)
  assert.equal(emailRequests, 2)
  assert.notEqual(authorizations[0], authorizations[1])
})

test('Brevo sender identity supports a display name and reply-to through documented body fields', async () => {
  let request
  const identityCredentials = { provider: credentials.provider, clientId: credentials.clientId, clientSecret: credentials.clientSecret }
  const provider = createDtiEmailProvider({
    ...identityCredentials,
    fetchImpl: async (url, options) => {
      if (url === tokenUrl) return tokenResponse()
      request = { url, options }
      return new Response(null, { status: 201 })
    },
  })
  await provider.send({ ...message, to: 'recipient@example.invalid' })
  const body = JSON.parse(request.options.body)
  assert.deepEqual(body.sender, { email: 'pedidos@tx.ridaosprint.com', name: 'RIDAOS PRINT' })
  assert.deepEqual(body.replyTo, { email: 'tiendaridaosprint@gmail.com', name: 'RIDAOS PRINT' })
})

test('Brevo adapter classifies permanent and retryable responses without exposing provider text', async () => {
  const makeProvider = (status) => createDtiEmailProvider({
    ...credentials,
    fetchImpl: async (url) => url === tokenUrl
      ? tokenResponse()
      : new Response('private provider response', { status }),
  })
  assert.deepEqual(await makeProvider(400).send({ ...message }), { ok: false, permanent: true })
  assert.deepEqual(await makeProvider(429).send({ ...message }), { ok: false, retryable: true })
  const unavailable = await makeProvider(503).send({ ...message })
  assert.equal(unavailable.ok, false)
  assert.equal(unavailable.uncertain, true)
  assert.match(unavailable.reconciliationKey, /^[0-9a-f-]{36}$/)
  const duplicate = createDtiEmailProvider({
    ...credentials,
    fetchImpl: async (url) => url === tokenUrl
      ? tokenResponse()
      : Response.json({ code: 'duplicate_parameter', message: 'duplicate' }, { status: 400 }),
  })
  const duplicateResult = await duplicate.send({ ...message })
  assert.equal(duplicateResult.ok, false)
  assert.equal(duplicateResult.uncertain, true)
  assert.match(duplicateResult.reconciliationKey, /^[0-9a-f-]{36}$/)
})

test('network loss after a possible Brevo acceptance returns an operator correlation key', async () => {
  const provider = createDtiEmailProvider({
    ...credentials,
    fetchImpl: async (url) => {
      if (url === tokenUrl) return tokenResponse()
      throw new Error('connection lost after upstream acceptance')
    },
  })
  const result = await provider.send({ ...message })
  assert.equal(result.ok, false)
  assert.equal(result.uncertain, true)
  assert.match(result.reconciliationKey, /^[0-9a-f-]{36}$/)
})

test('Brevo M2M authentication failures do not call the email endpoint', async () => {
  let sendAttempted = false
  const provider = createDtiEmailProvider({
    ...credentials,
    fetchImpl: async (url) => {
      if (url === tokenUrl) return new Response('private token response', { status: 401 })
      sendAttempted = true
      return new Response(null, { status: 201 })
    },
  })
  const result = await provider.send({ ...message })
  assert.deepEqual(result, { ok: false, permanent: true })
  assert.equal(sendAttempted, false)
})

test('provider factory rejects unsupported providers and incomplete credentials', () => {
  assert.throws(() => createDtiEmailProvider({ provider: 'unknown', apiKey: 'x', from: 'x@example.invalid' }), /Unsupported/)
  assert.throws(() => createDtiEmailProvider({ provider: 'brevo', clientId: 'id', clientSecret: '', from: 'x@example.invalid' }), /configuration/)
})
