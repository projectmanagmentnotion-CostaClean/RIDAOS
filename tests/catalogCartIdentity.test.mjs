import assert from 'node:assert/strict'
import test from 'node:test'
import { createCatalogCartId } from '../src/features/cart/utils/catalogCartIdentity.mjs'

test('catalog cart IDs remain unique when multiple items are added in the same clock tick', () => {
  let uuid = 0
  const cryptoApi = { randomUUID: () => `test-${++uuid}` }
  const first = createCatalogCartId('papeleria', cryptoApi)
  const second = createCatalogCartId('papeleria', cryptoApi)

  assert.notEqual(first, second)
  assert.match(first, /^papeleria-test-1$/)
  assert.match(second, /^papeleria-test-2$/)
})

test('catalog cart IDs use a safe fallback when randomUUID is unavailable', () => {
  const first = createCatalogCartId('textil', {})
  const second = createCatalogCartId('textil', {})

  assert.notEqual(first, second)
  assert.match(first, /^textil-/)
  assert.match(second, /^textil-/)
})

test('invalid category identifiers cannot inject separators into cart IDs', () => {
  assert.match(createCatalogCartId('../unsafe', { randomUUID: () => 'fixed' }), /^item-fixed$/)
})
