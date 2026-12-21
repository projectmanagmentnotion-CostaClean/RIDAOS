import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveHomeEditorialPreview } from '../src/sections/home/resolveHomeEditorialPreview.mjs'
import { resolveHomePreparationPreview } from '../src/sections/home/resolveHomePreparationPreview.mjs'

test('Home editorial draft changes only its titles', () => {
  const base = { primaryTitle: 'What', secondaryTitle: 'Who', entryId: 'dti' }
  assert.deepEqual(resolveHomeEditorialPreview(base, { primaryTitle: 'New', entryId: 'other' }), {
    primaryTitle: 'New', secondaryTitle: 'Who', entryId: 'dti',
  })
})

test('Home preparation draft changes only its guidance headings', () => {
  const base = { uploadTitle: 'Prepare', trustTitle: 'Trust', steps: ['app-owned'] }
  assert.deepEqual(resolveHomePreparationPreview(base, { uploadTitle: 'Files', steps: ['draft'] }), {
    uploadTitle: 'Files', trustTitle: 'Trust', steps: ['app-owned'],
  })
})

test('Home editorial and preparation previews safely fall back for invalid fields', () => {
  const editorial = { primaryTitle: 'What', secondaryTitle: 'Who' }
  const preparation = { uploadTitle: 'Prepare', trustTitle: 'Trust' }
  assert.deepEqual(resolveHomeEditorialPreview(editorial, { primaryTitle: 'x'.repeat(601) }), editorial)
  assert.deepEqual(resolveHomePreparationPreview(preparation, null), preparation)
})
