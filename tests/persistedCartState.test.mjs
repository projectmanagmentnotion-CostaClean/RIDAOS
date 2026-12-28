import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { sanitizePersistedCartState } from '../src/features/cart/utils/persistedCartState.mjs'

const cartStoreSource = await readFile(new URL('../src/store/useCartStore.ts', import.meta.url), 'utf8')

const catalogEntries = [{
  id: 'dtf-metro',
  name: 'DTI Innuro por metro',
  route: '#/producto/dti-por-metro',
  configuratorFields: [
    { key: 'meters', type: 'meters' },
    { key: 'file', type: 'file' },
    { key: 'notes', type: 'textarea' },
    { key: 'shape', type: 'select', options: [{ value: 'square' }] },
    { key: 'widthCm', type: 'text' },
  ],
}]

test('cart persistence retains valid product choices but drops artwork metadata, review state, and free text', () => {
  const sanitized = sanitizePersistedCartState({
    couponCode: 'SAVE',
    shippingMethod: 'standard',
    editingItemId: 'line-1',
    items: [{
      id: 'line-1',
      lineQuantity: 1,
      catalogEntryId: 'dtf-metro',
      productType: 'dtf',
      productName: 'untrusted local label',
      configuration: {
        meters: 2,
        notes: 'PERSONAL_NOTE_SENTINEL',
        summary: ['Archivo: ARTWORK_NAME_SENTINEL'],
        adaptationRequested: true,
        adaptationBrief: 'ADAPTATION_BRIEF_SENTINEL',
        adaptationConsentAccepted: true,
        options: { shape: 'square', widthCm: '8.5', file: 'ARTWORK_NAME_SENTINEL', notes: 'PERSONAL_NOTE_SENTINEL', unknown: 'discard' },
      },
      pricing: { unitPrice: 15, subtotal: 30, extras: 0, total: 30, vatIncluded: true },
      artwork: {
        id: 'upload-line-1', itemId: 'line-1', fileName: 'ARTWORK_NAME_SENTINEL', fileType: 'image/png',
        fileSize: 500, formatLabel: 'PNG', status: 'approved', uploadedAt: '2026-12-28T00:00:00Z',
        notes: 'ARTWORK_REVIEW_SENTINEL', acceptance: { clientAccepted: true },
        previewSummary: { customerSummary: 'ARTWORK_ANALYSIS_SENTINEL' },
      },
    }],
  }, catalogEntries)

  const serialized = JSON.stringify(sanitized)
  for (const sentinel of ['PERSONAL_NOTE_SENTINEL', 'ARTWORK_NAME_SENTINEL', 'ADAPTATION_BRIEF_SENTINEL', 'ARTWORK_REVIEW_SENTINEL', 'ARTWORK_ANALYSIS_SENTINEL']) {
    assert.equal(serialized.includes(sentinel), false)
  }
  assert.equal(serialized.includes('acceptance'), false)
  assert.equal(serialized.includes('previewSummary'), false)
  assert.deepEqual(sanitized.items[0].configuration.options, { shape: 'square', widthCm: '8.5' })
  assert.equal(sanitized.items[0].configuration.meters, 2)
  assert.equal(sanitized.items[0].configuration.adaptationRequested, true)
  assert.equal(sanitized.items[0].artwork.fileName, 'Sin archivo adjunto')
  assert.equal(sanitized.items[0].artwork.status, 'pending_review')
  assert.equal('editingItemId' in sanitized, false)
})

test('text-like configurator values persist only when they are numeric measurements', () => {
  const sanitized = sanitizePersistedCartState({ items: [{
    id: 'line-2', catalogEntryId: 'dtf-metro', productType: 'dtf',
    configuration: { options: { widthCm: 'customer@example.invalid' } },
    artwork: {}, pricing: {},
  }] }, catalogEntries)

  assert.deepEqual(sanitized.items[0].configuration.options, {})
})

test('invalid or unknown persisted cart lines are discarded and shipping fails back to pickup', () => {
  const sanitized = sanitizePersistedCartState({
    shippingMethod: 'unknown',
    items: [null, { id: 'x', catalogEntryId: 'not-in-catalog', productType: 'dtf' }],
  }, catalogEntries)

  assert.deepEqual(sanitized.items, [])
  assert.equal(sanitized.shippingMethod, 'pickup')
})

test('cart store applies sanitization to writes and all legacy-version migrations', () => {
  assert.match(cartStoreSource, /version:\s*3/)
  assert.match(cartStoreSource, /sanitizePersistedCartState\(normalized, catalogEntries\)/)
  assert.match(cartStoreSource, /partialize:\s*\(state\)\s*=>\s*sanitizePersistedCartState\(state, catalogEntries\)/)
})
