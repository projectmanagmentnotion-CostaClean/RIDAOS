import assert from 'node:assert/strict'
import test from 'node:test'
import { withWebQaSessionExpiry } from '../src/infrastructure/supabase/webQaSessionExpiry.mjs'

test('preserves the absolute expiry supplied by Supabase', () => {
  assert.deepEqual(withWebQaSessionExpiry({ access_token: 'qa', expires_at: 1893456000 }, 100), {
    access_token: 'qa',
    expires_at: 1893456000,
  })
})

test('derives expiry from the provider lifetime when no absolute timestamp is supplied', () => {
  assert.equal(withWebQaSessionExpiry({ expires_in: 900 }, 1000)?.expires_at, 1900)
})

test('uses a bounded compatibility default for responses without expiry metadata', () => {
  assert.equal(withWebQaSessionExpiry({}, 1000)?.expires_at, 4600)
})

test('rejects invalid session containers and ignores invalid expiry values', () => {
  assert.equal(withWebQaSessionExpiry(null, 1000), null)
  assert.equal(withWebQaSessionExpiry([], 1000), null)
  assert.equal(withWebQaSessionExpiry({ expires_in: -1 }, 1000)?.expires_at, 4600)
})
