import test from 'node:test'
import assert from 'node:assert/strict'
import {
  BREVO_SANDBOX_PROBE_RECIPIENT,
  BREVO_SANDBOX_PROBE_SCOPE,
  probeBrevoSandbox,
} from '../supabase/functions/_shared/dtiBrevoSandboxProbe.mjs'

const tokenResponse = (scope = BREVO_SANDBOX_PROBE_SCOPE) => Response.json({
  access_token: 'short-lived-test-token',
  token_type: 'Bearer',
  expires_in: 3600,
  scope,
}, { status: 200 })

test('sandbox probe requests only the approved M2M scope and uses fixed non-delivery mode', async () => {
  const requests = []
  const result = await probeBrevoSandbox({
    clientId: 'test-client-id',
    clientSecret: 'test-client-secret',
    fetchImpl: async (url, options) => {
      requests.push({ url, options })
      return requests.length === 1
        ? tokenResponse()
        : Response.json({ messageId: 'must-not-be-returned-or-logged' }, { status: 201 })
    },
  })

  assert.deepEqual(result, { ok: true, status: 201 })
  assert.equal(requests.length, 2)
  const [tokenRequest, emailRequest] = requests
  assert.equal(tokenRequest.url, 'https://api.brevo.com/realms/partner/oauth/token')
  assert.equal(tokenRequest.options.method, 'POST')
  assert.equal(tokenRequest.options.headers['content-type'], 'application/x-www-form-urlencoded')
  const tokenBody = new URLSearchParams(tokenRequest.options.body)
  assert.equal(tokenBody.get('grant_type'), 'client_credentials')
  assert.equal(tokenBody.get('client_id'), 'test-client-id')
  assert.equal(tokenBody.get('client_secret'), 'test-client-secret')
  assert.equal(tokenBody.get('scope'), 'transactional.email:write')

  assert.equal(emailRequest.url, 'https://api.brevo.com/v3/smtp/email')
  assert.equal(emailRequest.options.method, 'POST')
  assert.equal(emailRequest.options.headers.authorization, 'Bearer short-lived-test-token')
  assert.equal('api-key' in emailRequest.options.headers, false)
  const body = JSON.parse(emailRequest.options.body)
  assert.deepEqual(body.headers, { 'X-Sib-Sandbox': 'drop' })
  assert.deepEqual(body.to, [{ email: 'dti-sandbox@example.invalid' }])
  assert.equal(BREVO_SANDBOX_PROBE_SCOPE, 'transactional.email:write')
  assert.equal(BREVO_SANDBOX_PROBE_RECIPIENT.endsWith('.invalid'), true)
  assert.deepEqual(body.sender, { email: 'pedidos@tx.ridaosprint.com', name: 'RIDAOS PRINT' })
  assert.deepEqual(body.replyTo, { email: 'tiendaridaosprint@gmail.com', name: 'RIDAOS PRINT' })
  assert.equal('tags' in body, false)
  assert.doesNotMatch(emailRequest.options.body, /order|customer|artwork|token/i)
  assert.doesNotMatch(JSON.stringify(result), /messageId|short-lived-test-token/)
})

test('sandbox probe refuses missing credentials before making a request', async () => {
  let called = false
  await assert.rejects(() => probeBrevoSandbox({
    clientId: '',
    clientSecret: 'test-client-secret',
    fetchImpl: async () => { called = true },
  }), /client ID is required/)
  await assert.rejects(() => probeBrevoSandbox({
    clientId: 'test-client-id',
    clientSecret: '',
    fetchImpl: async () => { called = true },
  }), /client secret is required/)
  assert.equal(called, false)
})

test('sandbox probe fails closed when the OAuth token scope is not exact', async () => {
  let calls = 0
  await assert.rejects(() => probeBrevoSandbox({
    clientId: 'test-client-id',
    clientSecret: 'test-client-secret',
    fetchImpl: async () => {
      calls += 1
      return tokenResponse('transactional.email:write contacts:read')
    },
  }), /unexpected scope or token/)
  assert.equal(calls, 1)
})

test('sandbox probe reports HTTP status without exposing response content', async () => {
  let calls = 0
  const result = await probeBrevoSandbox({
    clientId: 'test-client-id',
    clientSecret: 'test-client-secret',
    fetchImpl: async () => {
      calls += 1
      return calls === 1
        ? tokenResponse()
        : new Response('private response body', { status: 400 })
    },
  })
  assert.deepEqual(result, { ok: false, status: 400 })
  assert.doesNotMatch(JSON.stringify(result), /private response body/)
})

test('sandbox probe does not send if M2M authentication fails', async () => {
  let calls = 0
  await assert.rejects(() => probeBrevoSandbox({
    clientId: 'test-client-id',
    clientSecret: 'test-client-secret',
    fetchImpl: async () => {
      calls += 1
      return new Response('sensitive provider body', { status: 401 })
    },
  }), /M2M authentication failed/)
  assert.equal(calls, 1)
})
