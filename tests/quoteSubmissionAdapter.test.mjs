import assert from 'node:assert/strict'
import test from 'node:test'
import {
  clearLocalQuoteDraft,
  localQuoteSubmissionAdapter,
  readLocalQuoteDraft,
  saveLocalQuoteDraft,
} from '../src/features/quotes/quoteSubmissionAdapter.mjs'

test('quote submission remains local-only until an approved adapter is supplied', async () => {
  const originalFetch = globalThis.fetch
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const values = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
      removeItem: (key) => values.delete(key),
    },
  })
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
    assert.equal(readLocalQuoteDraft()?.details, 'Borrador sintético sin datos de contacto')
    assert.ok(Object.isFrozen(localQuoteSubmissionAdapter))
  } finally {
    globalThis.fetch = originalFetch
    if (previousStorage) Object.defineProperty(globalThis, 'localStorage', previousStorage)
    else delete globalThis.localStorage
  }
})

test('local quote draft storage validates fields and can be cleared', () => {
  const values = new Map()
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  }
  const draft = {
    service: 'wrapping',
    details: 'Borrador QA',
    width: '',
    height: '',
    fileName: 'referencia.pdf',
  }

  const saved = saveLocalQuoteDraft(draft, storage)
  assert.equal(saved.details, draft.details)
  assert.match(saved.savedAt, /^\d{4}-\d{2}-\d{2}T/)
  assert.equal(readLocalQuoteDraft(storage)?.fileName, draft.fileName)
  assert.equal(clearLocalQuoteDraft(storage), true)
  assert.equal(readLocalQuoteDraft(storage), null)
})

test('malformed local quote drafts are discarded and failed storage is reported', () => {
  const values = new Map([['ridaos:quote-draft:v1', '{not-json']])
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  }
  assert.equal(readLocalQuoteDraft(storage), null)
  assert.equal(values.has('ridaos:quote-draft:v1'), false)
  assert.throws(() => saveLocalQuoteDraft({ service: 'x', details: '', width: '', height: '', fileName: '' }, storage), /servicio y una descripción/)
  assert.throws(() => saveLocalQuoteDraft({ service: 'x', details: 'ok', width: '', height: '', fileName: '' }, {
    setItem() { throw new Error('quota') },
  }), /No se pudo guardar el borrador/)
})
