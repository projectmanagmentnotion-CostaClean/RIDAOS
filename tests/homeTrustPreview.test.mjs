import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveHomeTrustPreview } from '../src/sections/home/resolveHomeTrustPreview.mjs'

const base = { eyebrow: 'Confianza', title: 'Ridaos', trustItems: ['app-owned'] }

test('Home trust preview changes its heading while preserving trust proof', () => {
  assert.deepEqual(resolveHomeTrustPreview(base, { eyebrow: 'Equipo', title: 'Nuevo título', trustItems: ['invented'] }), {
    eyebrow: 'Equipo', title: 'Nuevo título', trustItems: ['app-owned'],
  })
})

test('Home trust preview falls back for malformed or oversized copy', () => {
  assert.deepEqual(resolveHomeTrustPreview(base, { eyebrow: null, title: 'x'.repeat(601) }), base)
})

test('Home trust preview ignores absent drafts', () => {
  assert.equal(resolveHomeTrustPreview(base, undefined), base)
})
