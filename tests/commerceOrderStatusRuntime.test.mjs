import assert from 'node:assert/strict'
import test from 'node:test'
import { resolveCommerceOrderStatusMode } from '../src/features/account/commerceOrderStatusRuntime.mjs'

const qaUrl = 'https://uzldkpnenmfjfwqfkhre.supabase.co'
const qaKey = 'sb_publishable_ridaos_commerce_qa'

test('Commerce account history requires the explicit QA flag and Auth QA mode', () => {
  assert.equal(resolveCommerceOrderStatusMode(undefined, 'supabase', qaUrl, qaKey), 'disabled')
  assert.equal(resolveCommerceOrderStatusMode('qa', 'none', qaUrl, qaKey), 'disabled')
  assert.equal(resolveCommerceOrderStatusMode('qa', 'supabase', qaUrl, qaKey), 'qa')
  assert.equal(resolveCommerceOrderStatusMode('production', 'supabase', qaUrl, qaKey), 'disabled')
})

test('Commerce account history refuses Production, unexpected URLs, and privileged keys', () => {
  assert.equal(resolveCommerceOrderStatusMode('qa', 'supabase', 'https://cvpagedrlculkqvvwxvu.supabase.co', qaKey), 'disabled')
  assert.equal(resolveCommerceOrderStatusMode('qa', 'supabase', `${qaUrl}.attacker.invalid`, qaKey), 'disabled')
  assert.equal(resolveCommerceOrderStatusMode('qa', 'supabase', qaUrl, 'sb_secret_forbidden'), 'disabled')
})
