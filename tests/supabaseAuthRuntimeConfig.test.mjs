import assert from 'node:assert/strict'
import test from 'node:test'
import { buildCustomerAuthRedirectUrl, isAllowedSupabaseRuntimeUrl, isPublicSupabaseKey, resolveBrowserAuthMode, resolveCustomerAuthMethodsMode, resolveSupabaseRuntimeConfig } from '../src/infrastructure/supabase/authRuntimeConfig.mjs'
import { toCustomerAuthSession } from '../src/infrastructure/supabase/authSession.mjs'

test('Supabase browser auth is limited to the exact QA project and local Supabase', () => {
  assert.equal(isAllowedSupabaseRuntimeUrl('https://uzldkpnenmfjfwqfkhre.supabase.co'), true)
  assert.equal(isAllowedSupabaseRuntimeUrl('https://hwkkuhsbizcqsakxahyk.supabase.co'), true)
  assert.equal(isAllowedSupabaseRuntimeUrl('http://localhost:54321'), true)
  assert.equal(isAllowedSupabaseRuntimeUrl('http://127.0.0.1:54321'), true)
  assert.equal(isAllowedSupabaseRuntimeUrl('https://cvpagedrlculkqvvwxvu.supabase.co'), false)
  assert.equal(isAllowedSupabaseRuntimeUrl('https://uzldkpnenmfjfwqfkhre.supabase.co.attacker.invalid'), false)
  assert.equal(isAllowedSupabaseRuntimeUrl('https://user@uzldkpnenmfjfwqfkhre.supabase.co'), false)
  assert.equal(isAllowedSupabaseRuntimeUrl('https://uzldkpnenmfjfwqfkhre.supabase.co/?redirect=https://attacker.invalid'), false)
  assert.equal(isAllowedSupabaseRuntimeUrl('http://localhost:3000'), false)
})

test('Commerce V2 Preview maps only its exact Vercel branch to the existing Web QA config', () => {
  const webQa = resolveSupabaseRuntimeConfig({
    supabaseUrl: 'https://uzldkpnenmfjfwqfkhre.supabase.co',
    anonKey: 'sb_publishable_fallback',
    webQaSupabaseUrl: 'https://hwkkuhsbizcqsakxahyk.supabase.co',
    webQaAnonKey: 'sb_publishable_webqa',
    vercelEnvironment: 'preview',
    gitBranch: 'feat/ridaos-commerce-v2',
  })
  assert.deepEqual(webQa, {
    url: 'https://hwkkuhsbizcqsakxahyk.supabase.co',
    anonKey: 'sb_publishable_webqa',
  })

  assert.deepEqual(resolveSupabaseRuntimeConfig({
    webQaSupabaseUrl: 'https://hwkkuhsbizcqsakxahyk.supabase.co',
    webQaAnonKey: 'sb_publishable_webqa',
    vercelEnvironment: 'preview',
    gitBranch: 'feat/another-branch',
  }), { url: undefined, anonKey: undefined })
  assert.deepEqual(resolveSupabaseRuntimeConfig({
    webQaSupabaseUrl: 'https://hwkkuhsbizcqsakxahyk.supabase.co',
    webQaAnonKey: 'sb_publishable_webqa',
    vercelEnvironment: 'production',
    gitBranch: 'main',
  }), { url: undefined, anonKey: undefined })
  assert.deepEqual(resolveSupabaseRuntimeConfig({
    supabaseUrl: 'https://uzldkpnenmfjfwqfkhre.supabase.co',
    anonKey: 'sb_publishable_fallback',
    webQaSupabaseUrl: 'https://hwkkuhsbizcqsakxahyk.supabase.co',
    vercelEnvironment: 'preview',
    gitBranch: 'feat/ridaos-commerce-v2',
  }), { url: undefined, anonKey: undefined })
  assert.deepEqual(resolveSupabaseRuntimeConfig({
    supabaseUrl: 'https://cvpagedrlculkqvvwxvu.supabase.co',
    anonKey: 'sb_publishable_production',
    vercelEnvironment: 'production',
    gitBranch: 'main',
  }), { url: undefined, anonKey: undefined })
})

test('customer passwordless and Google methods stay disabled outside the exact Web QA project', () => {
  const key = 'sb_publishable_webqa'
  assert.equal(resolveCustomerAuthMethodsMode('qa', 'supabase', 'https://hwkkuhsbizcqsakxahyk.supabase.co', key), 'qa')
  assert.equal(resolveCustomerAuthMethodsMode('qa', 'supabase', 'https://hwkkuhsbizcqsakxahyk.supabase.co'), 'disabled')
  assert.equal(resolveCustomerAuthMethodsMode('qa', 'supabase', 'https://uzldkpnenmfjfwqfkhre.supabase.co', key), 'disabled')
  assert.equal(resolveCustomerAuthMethodsMode('qa', 'none', 'https://hwkkuhsbizcqsakxahyk.supabase.co', key), 'disabled')
  assert.equal(resolveCustomerAuthMethodsMode('enabled', 'supabase', 'https://hwkkuhsbizcqsakxahyk.supabase.co', key), 'disabled')
  assert.equal(resolveCustomerAuthMethodsMode('qa', 'supabase', 'https://hwkkuhsbizcqsakxahyk.supabase.co.attacker.invalid', key), 'disabled')
  assert.equal(resolveCustomerAuthMethodsMode('qa', 'supabase', 'https://user@hwkkuhsbizcqsakxahyk.supabase.co', key), 'disabled')
})

test('browser auth fails closed when URL or publishable key is missing or not QA-allowed', () => {
  assert.equal(resolveBrowserAuthMode('supabase', 'https://hwkkuhsbizcqsakxahyk.supabase.co', 'sb_publishable_webqa'), 'supabase')
  assert.equal(resolveBrowserAuthMode('supabase', 'https://hwkkuhsbizcqsakxahyk.supabase.co', undefined), 'none')
  assert.equal(resolveBrowserAuthMode('supabase', undefined, 'sb_publishable_webqa'), 'none')
  assert.equal(resolveBrowserAuthMode('supabase', 'https://cvpagedrlculkqvvwxvu.supabase.co', 'sb_publishable_production'), 'none')
  assert.equal(resolveBrowserAuthMode('disabled', 'https://hwkkuhsbizcqsakxahyk.supabase.co', 'sb_publishable_webqa'), 'none')
})

test('customer password recovery and Google redirect use an exact HTTPS app origin only in Web QA', () => {
  assert.equal(
    buildCustomerAuthRedirectUrl('https://commerce-preview.vercel.app', 'qa', 'supabase', 'https://hwkkuhsbizcqsakxahyk.supabase.co', 'sb_publishable_webqa'),
    'https://commerce-preview.vercel.app/#/mi-cuenta',
  )
  assert.equal(
    buildCustomerAuthRedirectUrl('http://localhost:5173', 'qa', 'supabase', 'https://hwkkuhsbizcqsakxahyk.supabase.co', 'sb_publishable_webqa'),
    'http://localhost:5173/#/mi-cuenta',
  )
  assert.throws(() => buildCustomerAuthRedirectUrl('https://commerce-preview.vercel.app', 'qa', 'supabase', 'https://uzldkpnenmfjfwqfkhre.supabase.co', 'sb_publishable_webqa'))
  assert.throws(() => buildCustomerAuthRedirectUrl('http://commerce-preview.vercel.app', 'qa', 'supabase', 'https://hwkkuhsbizcqsakxahyk.supabase.co', 'sb_publishable_webqa'))
  assert.throws(() => buildCustomerAuthRedirectUrl('https://commerce-preview.vercel.app/path', 'qa', 'supabase', 'https://hwkkuhsbizcqsakxahyk.supabase.co', 'sb_publishable_webqa'))
})

test('browser auth accepts only publishable or legacy anon keys', () => {
  const jwt = (role) => `eyJhbGciOiJub25lIn0.${Buffer.from(JSON.stringify({ role })).toString('base64url')}.signature`
  assert.equal(isPublicSupabaseKey('sb_publishable_test_value'), true)
  assert.equal(isPublicSupabaseKey(jwt('anon')), true)
  assert.equal(isPublicSupabaseKey(jwt('service_role')), false)
  assert.equal(isPublicSupabaseKey('sb_secret_test_value'), false)
  assert.equal(isPublicSupabaseKey('not-a-key'), false)
})

test('authenticated identity never infers customer or staff permissions from user metadata', () => {
  assert.deepEqual(toCustomerAuthSession({
    id: 'user-id',
    email: 'customer@example.invalid',
    app_metadata: { role: 'admin' },
    user_metadata: { role: 'super_admin' },
  }), {
    status: 'authenticated',
    user: { id: 'user-id', email: 'customer@example.invalid', role: 'guest' },
  })
  assert.deepEqual(toCustomerAuthSession({ id: 'user-id', email: null }), { status: 'anonymous', user: null })
})
