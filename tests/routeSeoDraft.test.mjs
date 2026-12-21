import assert from 'node:assert/strict'
import test from 'node:test'
import {
  MAX_ROUTE_SEO_DESCRIPTION_LENGTH,
  MAX_ROUTE_SEO_TITLE_LENGTH,
  resolveRouteSeoMeta,
} from '../src/content/routeSeoDraft.mjs'

const fallback = { title: 'Título base', description: 'Descripción base' }

test('route SEO drafts override only title and description for the current route', () => {
  const resolved = resolveRouteSeoMeta('#/servicios/wrapping?service=qa', {
    '#/servicios/wrapping': { title: 'Título de prueba', description: 'Descripción de prueba' },
    '#/servicios/ppf': { title: 'No se debe aplicar', description: 'Otra ruta' },
  }, fallback)

  assert.deepEqual(resolved, { title: 'Título de prueba', description: 'Descripción de prueba' })
})

test('empty or invalid fields fall back to the existing route metadata', () => {
  const resolved = resolveRouteSeoMeta('#/servicios/wrapping', {
    '#/servicios/wrapping': { title: '  ', description: 12 },
  }, fallback)

  assert.deepEqual(resolved, fallback)
})

test('missing route drafts preserve existing metadata', () => {
  assert.deepEqual(resolveRouteSeoMeta('#/servicios/ppf', {}, fallback), fallback)
})

test('route SEO drafts accept values at the editor limits', () => {
  const title = 'T'.repeat(MAX_ROUTE_SEO_TITLE_LENGTH)
  const description = 'D'.repeat(MAX_ROUTE_SEO_DESCRIPTION_LENGTH)
  assert.deepEqual(resolveRouteSeoMeta('#/servicios/wrapping', {
    '#/servicios/wrapping': { title, description },
  }, fallback), { title, description })
})

test('oversized imported SEO fields fall back independently to route metadata', () => {
  const resolved = resolveRouteSeoMeta('#/servicios/wrapping', {
    '#/servicios/wrapping': {
      title: 'T'.repeat(MAX_ROUTE_SEO_TITLE_LENGTH + 1),
      description: 'Descripción válida importada',
    },
  }, fallback)

  assert.deepEqual(resolved, { title: fallback.title, description: 'Descripción válida importada' })
})
