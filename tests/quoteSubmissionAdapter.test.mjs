import assert from 'node:assert/strict'
import test from 'node:test'
import { localQuoteSubmissionAdapter } from '../src/features/quotes/quoteSubmissionAdapter.mjs'

test('quote submission remains local-only until an approved adapter is supplied', async () => {
  const originalFetch = globalThis.fetch
  let fetchCalls = 0
  globalThis.fetch = async () => {
    fetchCalls += 1
    throw new Error('The local quote adapter must not send requests')
  }

  try {
    const result = await localQuoteSubmissionAdapter.submit({
      service: 'wrapping',
      details: 'Borrador sintético sin datos de contacto',
      width: '',
      height: '',
      fileName: '',
    })

    assert.deepEqual(result, { status: 'local-only' })
    assert.equal(fetchCalls, 0)
    assert.ok(Object.isFrozen(localQuoteSubmissionAdapter))
  } finally {
    globalThis.fetch = originalFetch
  }
})
