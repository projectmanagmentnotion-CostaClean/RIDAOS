import assert from 'node:assert/strict'
import test from 'node:test'
import { WebQaAuthError, WebQaTransportError, shouldClearWebQaSession } from '../src/infrastructure/supabase/webQaAuthErrors.mjs'

test('only definitive credential failures clear a stored Web QA session', () => {
  for (const status of [400, 401, 403]) assert.equal(shouldClearWebQaSession(new WebQaAuthError(status)), true)
  for (const status of [408, 429, 500, 503]) assert.equal(shouldClearWebQaSession(new WebQaAuthError(status)), false)
  assert.equal(shouldClearWebQaSession(new WebQaTransportError()), false)
  assert.equal(shouldClearWebQaSession(new Error('unexpected')), false)
})

