import test from 'node:test'
import assert from 'node:assert/strict'
import { applyCatalogDraftPresentation } from '../src/catalog/catalogDraftPresentation.mjs'

test('catalog preview applies draft name and short description while preserving commercial fields', () => {
  const original = {
    id: 'dti',
    name: 'DTI original',
    shortDescription: 'Descripción original',
    basePrice: 12.5,
    purchaseMode: 'direct',
    route: '#/producto/dti',
  }

  const result = applyCatalogDraftPresentation([original], [
    { id: 'dti', name: 'DTI de prueba', shortDescription: 'Texto de prueba', basePrice: 0, purchaseMode: 'quote' },
  ])

  assert.deepEqual(result[0], {
    ...original,
    name: 'DTI de prueba',
    shortDescription: 'Texto de prueba',
  })
  assert.equal(result[0].basePrice, 12.5)
  assert.equal(result[0].purchaseMode, 'direct')
})

test('catalog preview ignores malformed and unrelated draft entries', () => {
  const original = { id: 'one', name: 'Original', shortDescription: 'Texto' }
  const result = applyCatalogDraftPresentation([original], [null, {}, { id: 'other', name: 'Otro' }])
  assert.deepEqual(result, [original])
})

test('catalog preview leaves entries unchanged when draft products are unavailable', () => {
  const entries = [{ id: 'one', name: 'Original', shortDescription: 'Texto' }]
  assert.equal(applyCatalogDraftPresentation(entries, null), entries)
})
