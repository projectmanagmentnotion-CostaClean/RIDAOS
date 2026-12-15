import test from 'node:test'
import assert from 'node:assert/strict'
import { parseReviewEntries, reviewExport } from '../src/features/vehicle-configurator/vehicleReviewState.ts'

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
