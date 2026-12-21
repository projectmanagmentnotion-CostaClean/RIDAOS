import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveHomeMetricsPreview } from '../src/sections/home/resolveHomeMetricsPreview.mjs'

const base = [
  { label: 'DTI', value: '15 €/m', note: 'Pedido mínimo 1 m.' },
  { label: 'Flujo', value: 'Configura', note: 'Paso a paso.' },
]

test('Home metrics preview changes editorial labels while preserving values', () => {
  const resolved = resolveHomeMetricsPreview(base, [
    { label: 'Transfer', value: '1 €/m', note: 'Texto revisado.' },
  ])

  assert.equal(resolved[0].label, 'Transfer')
  assert.equal(resolved[0].note, 'Texto revisado.')
  assert.equal(resolved[0].value, '15 €/m')
  assert.deepEqual(resolved[1], base[1])
})

test('Home metrics preview falls back for malformed or oversized copy', () => {
  const resolved = resolveHomeMetricsPreview(base, [null, { label: 'x'.repeat(601) }])
  assert.deepEqual(resolved, base)
})

test('Home metrics preview ignores a non-array draft', () => {
  assert.equal(resolveHomeMetricsPreview(base, {}), base)
})
