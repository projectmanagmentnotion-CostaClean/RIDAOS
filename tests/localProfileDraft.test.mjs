import assert from 'node:assert/strict'
import test from 'node:test'
import { normalizeLocalProfileDraft } from '../src/features/account/localProfileDraft.mjs'

const profile = { name: ' Ana Ridaos ', email: ' ana@example.invalid ', phone: ' 600 000 000 ', company: ' Taller ' }

test('local profile draft trims fields and keeps optional company data bounded', () => {
  assert.deepEqual(normalizeLocalProfileDraft(profile), {
    status: 'valid',
    value: { name: 'Ana Ridaos', email: 'ana@example.invalid', phone: '600 000 000', company: 'Taller' },
  })
  assert.deepEqual(normalizeLocalProfileDraft({ ...profile, company: '  ' }), {
    status: 'valid',
    value: { name: 'Ana Ridaos', email: 'ana@example.invalid', phone: '600 000 000', company: '' },
  })
})

test('local profile draft rejects blank, malformed, and oversized required fields', () => {
  assert.deepEqual(normalizeLocalProfileDraft({ ...profile, name: '   ' }), { status: 'invalid', field: 'name' })
  assert.deepEqual(normalizeLocalProfileDraft({ ...profile, email: 'not-an-email' }), { status: 'invalid', field: 'email' })
  assert.deepEqual(normalizeLocalProfileDraft({ ...profile, phone: '' }), { status: 'invalid', field: 'phone' })
  assert.deepEqual(normalizeLocalProfileDraft({ ...profile, company: 'x'.repeat(121) }), { status: 'invalid', field: 'company' })
})

test('local profile editor is gated to mock data and labels browser-only persistence', async () => {
  const { readFile } = await import('node:fs/promises')
  const page = await readFile(new URL('../src/pages/MiCuenta.tsx', import.meta.url), 'utf8')
  assert.match(page, /runtimeConfig\.dataMode === 'mock' && runtimeConfig\.authMode === 'none'/)
  assert.match(page, /await saveCustomer\(/)
  assert.match(page, /guardan solo en este navegador/)
  assert.match(page, /La edición real del perfil todavía no está conectada/)
  assert.doesNotMatch(page, /fetch\(|createClient\(/)
})

