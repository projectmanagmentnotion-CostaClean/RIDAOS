import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveHomeProcessPreview } from '../src/sections/home/resolveHomeProcessPreview.mjs'

const base = { eyebrow: 'Cómo funciona', title: 'Del archivo al pedido', fixed: true }

test('Home process preview changes only its editorial heading fields', () => {
  assert.deepEqual(resolveHomeProcessPreview(base, { eyebrow: 'Proceso', title: 'Nuevo título', fixed: false }), {
    eyebrow: 'Proceso', title: 'Nuevo título', fixed: true,
  })
})

test('Home process preview falls back for malformed or oversized fields', () => {
  assert.deepEqual(resolveHomeProcessPreview(base, { eyebrow: null, title: 'x'.repeat(601) }), {
    eyebrow: base.eyebrow, title: base.title, fixed: true,
  })
})

test('Home process preview ignores absent drafts', () => {
  assert.equal(resolveHomeProcessPreview(base, undefined), base)
})
