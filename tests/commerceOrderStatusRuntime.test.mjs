import assert from 'node:assert/strict'
import test from 'node:test'
import { resolveCommerceArtworkAcceptanceMode, resolveCommerceArtworkDownloadMode, resolveCommerceOrderStatusMode } from '../src/features/account/commerceOrderStatusRuntime.mjs'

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
  assert.equal(resolveCommerceOrderStatusMode('qa', 'supabase', 'https://hwkkuhsbizcqsakxahyk.supabase.co', qaKey), 'disabled')
  assert.equal(resolveCommerceOrderStatusMode('qa', 'supabase', `${qaUrl}.attacker.invalid`, qaKey), 'disabled')
  assert.equal(resolveCommerceOrderStatusMode('qa', 'supabase', qaUrl, 'sb_secret_forbidden'), 'disabled')
  assert.equal(resolveCommerceOrderStatusMode('qa', 'supabase', 'http://127.0.0.1:54321', qaKey), 'qa')
  assert.equal(resolveCommerceOrderStatusMode('qa', 'supabase', 'http://127.0.0.1:54322', qaKey), 'disabled')
})

test('Commerce artwork download needs its own QA opt-in and enabled order history', () => {
  assert.equal(resolveCommerceArtworkDownloadMode(undefined, 'qa'), 'disabled')
  assert.equal(resolveCommerceArtworkDownloadMode('qa', 'disabled'), 'disabled')
  assert.equal(resolveCommerceArtworkDownloadMode('production', 'qa'), 'disabled')
  assert.equal(resolveCommerceArtworkDownloadMode('qa', 'qa'), 'qa')
})

test('Commerce artwork acceptance needs its own QA opt-in and enabled order history', () => {
  assert.equal(resolveCommerceArtworkAcceptanceMode(undefined, 'qa'), 'disabled')
  assert.equal(resolveCommerceArtworkAcceptanceMode('qa', 'disabled'), 'disabled')
  assert.equal(resolveCommerceArtworkAcceptanceMode('qa', 'qa'), 'qa')
})
