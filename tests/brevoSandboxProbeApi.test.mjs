import assert from 'node:assert/strict'
import test from 'node:test'
import { createBrevoSandboxProbeHandler } from '../api/qa/brevo-sandbox-probe.mjs'

const host = 'ridaos-git-f-5942cd-projectmanagmentnotion-costacleans-projects.vercel.app'
const origin = `https://${host}`
const branch = 'feat/ridaos-cinematic-commerce-phase-01'

function configuredEnv(overrides = {}) {
  return {
    VERCEL_ENV: 'preview',
    VERCEL_GIT_COMMIT_REF: branch,
    QUOTE_EMAIL_API_KEY: 'synthetic-only-test-key',
    ...overrides,
  }
}

function request(method = 'POST', overrides = {}) {
  return {
    method,
    headers: {
      host,
      origin,
      'x-ridaos-qa-probe': 'sandbox-no-delivery',
    },
    ...overrides,
  }
}

function response() {
  return {
    headers: {}, statusCode: 0, payload: undefined, html: undefined,
    setHeader(name, value) { this.headers[name] = value; return this },
    status(code) { this.statusCode = code; return this },
    json(payload) { this.payload = payload; return this },
    send(html) { this.html = html; return this },
  }
}

test('sandbox probe page is available only on the protected Preview alias and branch', async () => {
  const handler = createBrevoSandboxProbeHandler({ env: configuredEnv() })
  const res = response()
  await handler(request('GET'), res)
  assert.equal(res.statusCode, 200)
  assert.match(res.html, /Prueba sintética Brevo QA/)
  assert.match(res.html, /No se envía ningún correo/)
  assert.equal(res.headers['Cache-Control'], 'no-store')
  assert.match(res.headers['Content-Security-Policy'], /connect-src 'self'/)

  for (const overrides of [
    { VERCEL_ENV: 'production' },
    { VERCEL_GIT_COMMIT_REF: 'main' },
    { VERCEL_GIT_COMMIT_REF: undefined },
  ]) {
    const denied = response()
    await createBrevoSandboxProbeHandler({ env: configuredEnv(overrides) })(request('GET'), denied)
    assert.equal(denied.statusCode, 404)
  }

  const wrongHost = response()
  await handler(request('GET', { headers: { host: 'ridaos.vercel.app' } }), wrongHost)
  assert.equal(wrongHost.statusCode, 404)
})

test('sandbox probe requires exact same-origin action and the Preview secret', async () => {
  let probeCalls = 0
  const handler = createBrevoSandboxProbeHandler({
    env: configuredEnv(),
    probe: async () => { probeCalls += 1; return { ok: true, status: 201 } },
  })

  for (const headers of [
    { host, origin: 'https://attacker.example', 'x-ridaos-qa-probe': 'sandbox-no-delivery' },
    { host, origin, 'x-ridaos-qa-probe': 'wrong-action' },
  ]) {
    const denied = response()
    await handler(request('POST', { headers }), denied)
    assert.equal(denied.statusCode, 403)
  }
  assert.equal(probeCalls, 0)

  const missingKey = response()
  await createBrevoSandboxProbeHandler({
    env: configuredEnv({ QUOTE_EMAIL_API_KEY: '' }),
    probe: async () => { probeCalls += 1; return { ok: true, status: 201 } },
  })(request('POST'), missingKey)
  assert.equal(missingKey.statusCode, 503)
  assert.equal(probeCalls, 0)
})

test('sandbox probe returns only non-delivery status and never returns the secret', async () => {
  const received = []
  const handler = createBrevoSandboxProbeHandler({
    env: configuredEnv(),
    probe: async (args) => { received.push(args); return { ok: true, status: 201, messageId: 'private-id' } },
  })
  const res = response()
  await handler(request('POST'), res)
  assert.equal(res.statusCode, 200)
  assert.deepEqual(res.payload, { status: 'accepted_no_delivery' })
  assert.deepEqual(received, [{ apiKey: 'synthetic-only-test-key' }])
  assert.doesNotMatch(JSON.stringify(res.payload), /key|private-id/i)
})

test('sandbox probe does not log or return provider response details on failure', async () => {
  const handler = createBrevoSandboxProbeHandler({
    env: configuredEnv(),
    probe: async () => ({ ok: false, status: 400, message: 'private provider detail' }),
  })
  const res = response()
  await handler(request('POST'), res)
  assert.equal(res.statusCode, 502)
  assert.deepEqual(res.payload, { code: 'sandbox_probe_failed', providerStatus: 400 })
  assert.doesNotMatch(JSON.stringify(res.payload), /private provider detail/)
})
