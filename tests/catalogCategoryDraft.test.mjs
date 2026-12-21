import assert from 'node:assert/strict'
import test from 'node:test'
import { applyCatalogCategoryDraft } from '../src/catalog/catalogCategoryDraft.mjs'

const families = [
  { id: 'dti', title: 'DTI por metro', shortDescription: 'Base DTI', href: '#/catalogo/dti' },
  { id: 'tarjetas', title: 'Tarjetas de visita', shortDescription: 'Base tarjetas', href: '#/catalogo/tarjetas' },
  { id: 'flyers', title: 'Flyers personalizados', shortDescription: 'Base flyers', href: '#/catalogo/flyers' },
  { id: 'unknown', title: 'Otra familia', shortDescription: 'Sin cambios', href: '#/catalogo/otra' },
]

test('category drafts update matching family copy while preserving route and other fields', () => {
  const result = applyCatalogCategoryDraft(families, [
    { key: 'dtf', label: 'DTI actualizado', description: 'Texto DTI de revisión', route: '#/ruta-alternativa' },
  ])

  assert.deepEqual(result[0], {
    ...families[0],
    title: 'DTI actualizado',
    shortDescription: 'Texto DTI de revisión',
  })
  assert.equal(result[0].href, families[0].href)
  assert.equal(result[1], families[1])
})

test('a shared product category updates family descriptions without replacing distinct family titles', () => {
  const result = applyCatalogCategoryDraft(families, [
    { key: 'papeleria', label: 'Papelería', description: 'Productos impresos de papel' },
  ])

  assert.equal(result[1].title, 'Tarjetas de visita')
  assert.equal(result[1].shortDescription, 'Productos impresos de papel')
  assert.equal(result[2].title, 'Flyers personalizados')
  assert.equal(result[2].shortDescription, 'Productos impresos de papel')
})

test('malformed or missing category drafts leave storefront families unchanged', () => {
  assert.deepEqual(applyCatalogCategoryDraft(families, [null, {}, { key: 'dtf', label: '  ', description: ' ' }]), families)
  assert.equal(applyCatalogCategoryDraft(families, null), families)
})
