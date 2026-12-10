import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import test from 'node:test'
import { businessContact, getQuoteMailtoHref, getQuoteWhatsAppHref } from '../src/config/businessContact.mjs'
import { createQuoteSubmissionHandler } from '../api/quote-submissions.mjs'

const origin = 'https://preview.example.test'
const idempotencyKey = 'quote:8cfdf97c-4e16-4e9c-9f66-f1616dd0e19b'
const body = Object.freeze({
  service: 'wrapping', name: 'Cliente de prueba', email: 'customer@example.test', phone: '+34 600 000 000',
  details: 'Consulta sintética para un vehículo.', width: '420 cm', height: '180 cm',
  privacyConsent: true, privacyNoticeVersion: '2026-12-01', website: '',
})

function configuredEnv(overrides = {}) {
  return {
    QUOTE_ALLOWED_ORIGINS: origin,
    QUOTE_EMAIL_TRANSPORT_ENABLED: 'true',
    QUOTE_EMAIL_PROVIDER: 'brevo',
    QUOTE_EMAIL_PROVIDER_APPROVED: 'true',
    QUOTE_EMAIL_PROVIDER_DPA_APPROVED: 'true',
    QUOTE_PRIVACY_APPROVED: 'true',
    QUOTE_PRIVACY_NOTICE_VERSION: '2026-12-01',
    QUOTE_EMAIL_API_KEY: 'synthetic-key',
    QUOTE_EMAIL_FROM: 'verified-sender@example.test',
    QUOTE_EMAIL_SENDER_VERIFIED: 'true',
    QUOTE_RATE_LIMIT_SALT: 'synthetic-test-salt-with-at-least-thirty-two-characters',
    QUOTE_RATE_LIMIT_STORE_APPROVED: 'true',
    QUOTE_DTI_ONLY_MODE: 'false',
    QUOTE_EMAIL_SANDBOX: 'true',
    ...overrides,
  }
}

function request(overrides = {}) {
  return {
    method: 'POST',
    headers: {
      origin,
      'content-type': 'application/json',
      'content-length': String(Buffer.byteLength(JSON.stringify(body))),
      'idempotency-key': idempotencyKey,
    },
    socket: { remoteAddress: '127.0.0.1' },
    body,
    ...overrides,
  }
}

function response() {
  return {
    headers: {}, statusCode: 0, payload: undefined, ended: false,
    setHeader(name, value) { this.headers[name] = value; return this },
    status(code) { this.statusCode = code; return this },
    json(payload) { this.payload = payload; return this },
    end() { this.ended = true; return this },
  }
}

function fakeProvider(calls) {
  return (config) => ({
    async send(message) {
      calls.push({ config, message })
      return { ok: true }
    },
  })
}

function memoryRateLimitForTest() {
  const buckets = new Map()
  return async ({ key, limit, now, windowMs }) => {
    const bucket = buckets.get(key)
    if (!bucket || now - bucket.startedAt >= windowMs) {
      buckets.set(key, { startedAt: now, count: 1 })
      return true
    }
    if (bucket.count >= limit) return false
    bucket.count += 1
    return true
  }
}

test('direct quote contacts use the confirmed email and WhatsApp number', () => {
  assert.equal(businessContact.email, 'tiendaridaosprint@gmail.com')
  assert.match(businessContact.googleMapsPlaceUrl, /google\.com\/maps\/place\/Ridao/)
  assert.match(businessContact.googleMapsPlaceUrl, /0xaed288c76286ba27/)
  const email = getQuoteMailtoHref({ service: 'PPF', details: 'Consulta breve' })
  assert.ok(email.startsWith('mailto:tiendaridaosprint@gmail.com?'))
  assert.match(decodeURIComponent(email), /Consulta breve/)
  assert.ok(getQuoteWhatsAppHref({ service: 'PPF' }).startsWith('https://wa.me/34625660343?text='))
})

test('quote API fails closed before reading the body when the provider/legal gates are missing', async () => {
  const handler = createQuoteSubmissionHandler({ env: { QUOTE_ALLOWED_ORIGINS: origin } })
  const req = request()
  Object.defineProperty(req, 'body', { get() { throw new Error('Body must not be read before the gates pass') } })
  const res = response()
  await handler(req, res)
  assert.equal(res.statusCode, 503)
  assert.deepEqual(res.payload, { code: 'quote_delivery_unavailable' })
})

test('quote API rejects an unknown origin without reading personal details', async () => {
  const handler = createQuoteSubmissionHandler({ env: configuredEnv(), consumeRateLimit: memoryRateLimitForTest() })
  const req = request({ headers: { ...request().headers, origin: 'https://attacker.example' } })
  Object.defineProperty(req, 'body', { get() { throw new Error('Body must not be read') } })
  const res = response()
  await handler(req, res)
  assert.equal(res.statusCode, 403)
  assert.deepEqual(res.payload, { code: 'origin_not_allowed' })
})

test('quote API remains unavailable until a shared rate-limit store is supplied', async () => {
  const handler = createQuoteSubmissionHandler({ env: configuredEnv() })
  const req = request()
  Object.defineProperty(req, 'body', { get() { throw new Error('Body must not be read without a rate-limit store') } })
  const res = response()
  await handler(req, res)
  assert.equal(res.statusCode, 503)
  assert.deepEqual(res.payload, { code: 'quote_delivery_unavailable' })
})

test('quote API uses the QA shared rate-limit RPC by default when configured', async () => {
  let rpcCalls = 0
  const calls = []
  const handler = createQuoteSubmissionHandler({
    env: configuredEnv({
      QUOTE_RATE_LIMIT_SUPABASE_URL: 'https://uzldkpnenmfjfwqfkhre.supabase.co',
      QUOTE_RATE_LIMIT_SUPABASE_SECRET_KEY: 'synthetic-qa-secret',
    }),
    fetchImpl: async (url) => {
      assert.equal(url, 'https://uzldkpnenmfjfwqfkhre.supabase.co/rest/v1/rpc/consume_quote_submission_rate_limit')
      rpcCalls += 1
      return { ok: true, async json() { return true } }
    },
    makeProvider: fakeProvider(calls),
  })
  const res = response()
  await handler(request(), res)
  assert.equal(res.statusCode, 202)
  assert.deepEqual(res.payload, { status: 'sandbox_no_delivery' })
  assert.equal(rpcCalls, 1)
  assert.equal(calls.length, 1)
  assert.equal(calls[0].config.sandbox, true)
})

test('quote API allows only a synthetic sandbox send and states that nothing was delivered', async () => {
  const calls = []
  const handler = createQuoteSubmissionHandler({ env: configuredEnv(), makeProvider: fakeProvider(calls), consumeRateLimit: memoryRateLimitForTest() })
  const res = response()
  await handler(request(), res)
  assert.equal(res.statusCode, 202)
  assert.deepEqual(res.payload, { status: 'sandbox_no_delivery' })
  assert.equal(calls.length, 1)
  assert.equal(calls[0].config.sandbox, true)
  assert.equal(calls[0].config.anonymousTracking, true)
  assert.equal(calls[0].message.to, businessContact.email)
  assert.equal(calls[0].message.idempotencyKey, idempotencyKey)
  assert.match(calls[0].message.text, /Consulta sintética/)
})

test('quote API requires matching privacy version, explicit consent, and safe escaped email content', async () => {
  const calls = []
  const handler = createQuoteSubmissionHandler({ env: configuredEnv(), makeProvider: fakeProvider(calls), consumeRateLimit: memoryRateLimitForTest() })
  const invalid = response()
  await handler(request({ body: { ...body, privacyNoticeVersion: 'old-version', privacyConsent: false } }), invalid)
  assert.equal(invalid.statusCode, 400)
  assert.equal(calls.length, 0)

  const valid = response()
  await handler(request({ body: { ...body, details: '<img src=x onerror=alert(1)>' } }), valid)
  assert.equal(valid.statusCode, 202)
  assert.match(calls[0].message.html, /&lt;img/)
  assert.doesNotMatch(calls[0].message.html, /<img/)
})

test('quote API refuses non-DTI quotation intake while the DTI-only flag is enabled', async () => {
  const calls = []
  const handler = createQuoteSubmissionHandler({ env: configuredEnv({ QUOTE_DTI_ONLY_MODE: 'true' }), makeProvider: fakeProvider(calls), consumeRateLimit: memoryRateLimitForTest() })
  const res = response()
  await handler(request(), res)
  assert.equal(res.statusCode, 503)
  assert.equal(calls.length, 0)
})

test('quote API rate limits a single client without exposing provider or input data', async () => {
  const calls = []
  const handler = createQuoteSubmissionHandler({ env: configuredEnv(), makeProvider: fakeProvider(calls), consumeRateLimit: memoryRateLimitForTest() })
  const results = []
  for (let index = 0; index < 5; index += 1) {
    const res = response()
    await handler(request({ headers: { ...request().headers, 'idempotency-key': `quote:8cfdf97c-4e16-4e9c-9f66-f1616dd0e1${String(index).padStart(2, '0')}` } }), res)
    results.push(res.statusCode)
  }
  assert.deepEqual(results, [202, 202, 202, 202, 429])
  assert.equal(calls.length, 4)
})

test('quote API uses the trusted Vercel client IP before the shared proxy socket address', async () => {
  const salt = configuredEnv().QUOTE_RATE_LIMIT_SALT
  const keys = []
  const handler = createQuoteSubmissionHandler({
    env: configuredEnv(),
    consumeRateLimit: async ({ key }) => { keys.push(key); return true },
    makeProvider: fakeProvider([]),
  })
  const addresses = ['198.51.100.10', '203.0.113.20']

  for (const [index, address] of addresses.entries()) {
    const req = request({
      headers: { ...request().headers, 'x-vercel-forwarded-for': address },
      socket: { remoteAddress: 'shared-vercel-proxy' },
      body: { ...body, name: `Cliente sintético ${index}` },
    })
    const res = response()
    await handler(req, res)
    assert.equal(res.statusCode, 202)
  }

  assert.deepEqual(keys, addresses.map((address) => createHmac('sha256', salt).update(address).digest('hex')))
  assert.notEqual(keys[0], keys[1])
})
