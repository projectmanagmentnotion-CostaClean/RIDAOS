import assert from 'node:assert/strict'
import test from 'node:test'
import { isAllowedSupabaseRuntimeUrl, isPublicSupabaseKey, resolveCustomerAuthMethodsMode } from '../src/infrastructure/supabase/authRuntimeConfig.mjs'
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

test('customer passwordless and Google methods stay disabled outside the exact Web QA project', () => {
  assert.equal(resolveCustomerAuthMethodsMode('qa', 'supabase', 'https://hwkkuhsbizcqsakxahyk.supabase.co'), 'qa')
  assert.equal(resolveCustomerAuthMethodsMode('qa', 'supabase', 'https://uzldkpnenmfjfwqfkhre.supabase.co'), 'disabled')
  assert.equal(resolveCustomerAuthMethodsMode('qa', 'none', 'https://hwkkuhsbizcqsakxahyk.supabase.co'), 'disabled')
  assert.equal(resolveCustomerAuthMethodsMode('enabled', 'supabase', 'https://hwkkuhsbizcqsakxahyk.supabase.co'), 'disabled')
  assert.equal(resolveCustomerAuthMethodsMode('qa', 'supabase', 'https://hwkkuhsbizcqsakxahyk.supabase.co.attacker.invalid'), 'disabled')
  assert.equal(resolveCustomerAuthMethodsMode('qa', 'supabase', 'https://user@hwkkuhsbizcqsakxahyk.supabase.co'), 'disabled')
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
