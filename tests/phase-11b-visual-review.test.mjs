import test from 'node:test'
import assert from 'node:assert/strict'
import { parseReviewEntries, reviewExport, previewReviewExport, previewReviewRevision, previewReviewStorageKey } from '../src/features/vehicle-configurator/vehicleReviewState.ts'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

test('local visual review validates IDs, decisions and note length', () => {
  const entries = parseReviewEntries(JSON.stringify({
    'vehicle-01': { visual: 'revise', note: 'x'.repeat(1200) },
    'vehicle-13': { visual: 'accept', note: 'invalid id' },
    'vehicle-02': { visual: 'publish', note: 'invalid decision' },
  }))
  assert.deepEqual(Object.keys(entries), ['vehicle-01'])
  assert.equal(entries['vehicle-01'].note.length, 1000)
  assert.equal(reviewExport(entries).rightsApproval, 'not-recorded')
  assert.deepEqual(parseReviewEntries('{'), {})
})

test('protected Preview decisions are bound to the exact reviewed derivatives', () => {
  const inventory = JSON.parse(readFileSync(new URL('../docs/ridaos-cinematic-commerce/phase-11b-automotive-evidence.json', import.meta.url)))
  const hashes = inventory.recovered.map(({ id, variants }) => [id, variants.desktop.sha256, variants.mobile.sha256])
  assert.equal(createHash('sha256').update(JSON.stringify(hashes)).digest('hex'), previewReviewRevision)
  assert.ok(previewReviewStorageKey.endsWith(previewReviewRevision))
  assert.equal(previewReviewExport({}).scope, 'protected-preview-privacy-review')
  assert.equal(previewReviewExport({}).revision, previewReviewRevision)
})
