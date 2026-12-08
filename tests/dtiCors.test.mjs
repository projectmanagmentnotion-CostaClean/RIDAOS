import test from 'node:test'
import assert from 'node:assert/strict'
import { dtiCorsHeaders, dtiCorsOriginsForProject } from '../supabase/functions/_shared/dtiCommerce.mjs'

const origins = 'http://localhost:5173,https://ridaos-nyx2ke2te-projectmanagmentnotion-costacleans-projects.vercel.app,https://ridaos-git-f-2c0516-projectmanagmentnotion-costacleans-projects.vercel.app'

test('DTI CORS reflects only an exact configured localhost or preview origin', () => {
  for (const origin of origins.split(',')) {
    const headers = dtiCorsHeaders(new Request('https://qa.supabase.co/functions/v1/dti-orders', { headers: { origin } }), origins, 'content-type', 'POST, OPTIONS')
    assert.equal(headers.get('access-control-allow-origin'), origin)
    assert.equal(headers.get('vary'), 'Origin')
  }
})

test('DTI CORS rejects wildcard, lookalike, unrelated and opaque origins', () => {
  const configured = origins + ',*.vercel.app,https://ridaos-nyx2ke2te-projectmanagmentnotion-costacleans-projects.vercel.app/path'
  for (const origin of ['https://evil.vercel.app', 'https://evil.vercel.app.attacker.test', 'https://ridaos-nyx2ke2te-projectmanagmentnotion-costacleans-projects.vercel.app.attacker.test', 'null']) {
    const headers = dtiCorsHeaders(new Request('https://qa.supabase.co/functions/v1/dti-orders', { headers: { origin } }), configured, 'content-type', 'POST, OPTIONS')
    assert.equal(headers.has('access-control-allow-origin'), false)
  }
})

test('DTI CORS omits origin for absent or malformed configured values', () => {
  const noOrigin = dtiCorsHeaders(new Request('https://qa.supabase.co/functions/v1/dti-orders'), origins, 'content-type', 'POST, OPTIONS')
  const malformed = dtiCorsHeaders(new Request('https://qa.supabase.co/functions/v1/dti-orders', { headers: { origin: 'http://localhost:5173' } }), 'http://localhost:5173/path,https://user:pass@example.test', 'content-type', 'POST, OPTIONS')
  assert.equal(noOrigin.has('access-control-allow-origin'), false)
  assert.equal(malformed.has('access-control-allow-origin'), false)
})

test('QA CORS preserves configured origins and adds only an exact extra QA origin once', () => {
  const candidate = 'https://ridaos-6y6f1j7nx-projectmanagmentnotion-costacleans-projects.vercel.app'
  const configured = 'http://localhost:5173,https://existing-preview.example'
  const extra = candidate + ',' + candidate + ',*.vercel.app,' + candidate + '/path'
  const qaOrigins = dtiCorsOriginsForProject(configured, 'https://uzldkpnenmfjfwqfkhre.supabase.co', extra)
  const previewOrigins = [
    'https://ridaos-git-f-2c0516-projectmanagmentnotion-costacleans-projects.vercel.app',
    'https://ridaos-r4tbexqbc-projectmanagmentnotion-costacleans-projects.vercel.app',
    candidate,
  ]
  const resultingOrigins = qaOrigins.split(',')
  assert.equal(resultingOrigins.filter((origin) => origin === 'http://localhost:5173').length, 1)
  assert.equal(resultingOrigins.filter((origin) => origin === 'https://existing-preview.example').length, 1)
  assert.equal(resultingOrigins.filter((origin) => origin === candidate).length, 1)
  for (const origin of previewOrigins) {
    const request = new Request('https://qa.supabase.co/functions/v1/dti-orders', { method: 'OPTIONS', headers: { origin, 'access-control-request-method': 'POST' } })
    const allowed = dtiCorsHeaders(request, qaOrigins, 'authorization, apikey, content-type', 'POST, OPTIONS')
    assert.equal(allowed.get('access-control-allow-origin'), origin)
    assert.equal(allowed.get('access-control-allow-methods'), 'POST, OPTIONS')
    assert.equal(allowed.get('vary'), 'Origin')
  }
  assert.equal(qaOrigins.includes('*.vercel.app'), false)

  const productionOrigins = dtiCorsOriginsForProject(configured, 'https://production-ref.supabase.co', candidate)
  const productionRequest = new Request('https://production.supabase.co/functions/v1/dti-orders', { method: 'OPTIONS', headers: { origin: candidate, 'access-control-request-method': 'POST' } })
  const productionDenied = dtiCorsHeaders(productionRequest, productionOrigins, 'content-type', 'POST, OPTIONS')
  assert.equal(productionOrigins, configured)
  assert.equal(productionDenied.has('access-control-allow-origin'), false)
})

test('all six browser DTI functions preserve old origins, allow the extra QA origin and reject external origins', () => {
  const candidate = 'https://ridaos-6y6f1j7nx-projectmanagmentnotion-costacleans-projects.vercel.app'
  const origins = [
    'https://ridaos-git-f-2c0516-projectmanagmentnotion-costacleans-projects.vercel.app',
    'https://ridaos-r4tbexqbc-projectmanagmentnotion-costacleans-projects.vercel.app',
    candidate,
  ]
  const configured = 'http://localhost:5173,https://existing-preview.example'
  const functions = [
    ['dti-orders', 'idempotency-key, x-dti-order-token'],
    ['dti-artwork', 'idempotency-key, x-dti-order-token'],
    ['dti-accept-artwork', 'x-dti-order-token'],
    ['dti-payment-intent', 'x-dti-order-token'],
    ['dti-adaptation-quotes', 'x-dti-order-token'],
    ['dti-staff-operations', 'idempotency-key'],
  ]

  for (const [name, extraHeaders] of functions) {
    const qaOrigins = dtiCorsOriginsForProject(configured, 'https://uzldkpnenmfjfwqfkhre.supabase.co', candidate + ',' + candidate)
    const rejected = dtiCorsHeaders(new Request('https://qa.supabase.co/functions/v1/' + name, { method: 'OPTIONS', headers: { origin: 'https://example.invalid', 'access-control-request-method': 'POST' } }), qaOrigins, 'authorization, apikey, content-type, ' + extraHeaders, 'POST, OPTIONS')
    for (const origin of origins) {
      const request = new Request('https://qa.supabase.co/functions/v1/' + name, { method: 'OPTIONS', headers: { origin, 'access-control-request-method': 'POST' } })
      const allowed = dtiCorsHeaders(request, qaOrigins, 'authorization, apikey, content-type, ' + extraHeaders, 'POST, OPTIONS')
      assert.equal(allowed.get('access-control-allow-origin'), origin, name + ' allows the exact QA Preview')
      assert.equal(allowed.get('access-control-allow-methods'), 'POST, OPTIONS')
      assert.equal(allowed.get('vary'), 'Origin')
    }
    assert.equal(rejected.has('access-control-allow-origin'), false, name + ' rejects unrelated origins')

    const productionOrigins = dtiCorsOriginsForProject(configured, 'https://production-ref.supabase.co', candidate)
    for (const origin of origins) {
      const production = dtiCorsHeaders(new Request('https://production.supabase.co/functions/v1/' + name, { method: 'OPTIONS', headers: { origin, 'access-control-request-method': 'POST' } }), productionOrigins, 'authorization, apikey, content-type, ' + extraHeaders, 'POST, OPTIONS')
      assert.equal(production.has('access-control-allow-origin'), false, name + ' does not allow the QA Preview in another project')
    }
  }
})
