import test from 'node:test'
import assert from 'node:assert/strict'
import { BREVO_SANDBOX_PROBE_RECIPIENT, probeBrevoSandbox } from '../supabase/functions/_shared/dtiBrevoSandboxProbe.mjs'

test('sandbox probe is hardwired to Brevo drop mode and a non-deliverable recipient', async () => {
  let request
  const result = await probeBrevoSandbox({
    apiKey: 'dummy-test-key',
    fetchImpl: async (url, options) => {
      request = { url, options }
      return Response.json({ messageId: 'must-not-be-returned-or-logged' }, { status: 201 })
    },
  })

  assert.deepEqual(result, { ok: true, status: 201 })
  assert.equal(request.url, 'https://api.brevo.com/v3/smtp/email')
  assert.equal(request.options.method, 'POST')
  assert.equal(request.options.headers['api-key'], 'dummy-test-key')
  const body = JSON.parse(request.options.body)
  assert.deepEqual(body.headers, { 'X-Sib-Sandbox': 'drop' })
  assert.deepEqual(body.to, [{ email: 'dti-sandbox@example.invalid' }])
  assert.equal(BREVO_SANDBOX_PROBE_RECIPIENT.endsWith('.invalid'), true)
  assert.deepEqual(body.sender, { email: 'pedidos@tx.ridaosprint.com', name: 'RIDAOS PRINT' })
  assert.deepEqual(body.replyTo, { email: 'tiendaridaosprint@gmail.com', name: 'RIDAOS PRINT' })
  assert.equal('tags' in body, false)
  assert.doesNotMatch(request.options.body, /order|customer|artwork|token/i)
  assert.doesNotMatch(JSON.stringify(result), /messageId/)
})

test('sandbox probe refuses missing credentials before making a request', async () => {
  let called = false
  await assert.rejects(() => probeBrevoSandbox({ apiKey: '', fetchImpl: async () => { called = true } }), /API key is required/)
  assert.equal(called, false)
})

test('sandbox probe reports HTTP status without exposing response content', async () => {
  const result = await probeBrevoSandbox({
    apiKey: 'dummy-test-key',
    fetchImpl: async () => new Response('private response body', { status: 400 }),
  })
  assert.deepEqual(result, { ok: false, status: 400 })
  assert.doesNotMatch(JSON.stringify(result), /private response body/)
})
