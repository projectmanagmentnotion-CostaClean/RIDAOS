import assert from 'node:assert/strict'
import test from 'node:test'
import { captureCatalogConfiguration, restoreCatalogConfiguration } from '../src/features/cart/utils/catalogCartConfiguration.mjs'

const fields = [
  { key: 'quantity', type: 'quantity' },
  { key: 'shape', type: 'select', options: [{ value: 'circle' }, { value: 'square' }] },
  { key: 'file', type: 'file' },
  { key: 'notes', type: 'textarea' },
]

test('cart captures only bounded product options and excludes file names and free text', () => {
  assert.deepEqual(captureCatalogConfiguration({
    quantity: '100',
    shape: 'circle',
    file: 'private-artwork.pdf',
    notes: 'customer notes',
    malformed_key: 'ignored',
    oversized: 'x'.repeat(501),
  }), { quantity: '100', shape: 'circle' })
})

test('cart restores only options supported by the current product fields', () => {
  assert.deepEqual(restoreCatalogConfiguration({
    quantity: '100',
    shape: 'circle',
    file: 'private-artwork.pdf',
    notes: 'customer notes',
    unknown: 'ignored',
    shapeInvalid: 'unknown',
  }, [...fields, { key: 'shapeInvalid', type: 'select', options: [{ value: 'square' }] }]), {
    quantity: '100',
    shape: 'circle',
  })
})
