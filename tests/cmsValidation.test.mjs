import assert from 'node:assert/strict'
import test from 'node:test'
import { CMS_SNAPSHOT_MAX_BYTES, CMS_SNAPSHOT_MAX_RECORDS, isCmsSnapshot } from '../src/features/cms/utils/cmsValidation.mjs'

const validSnapshot = () => ({
  version: 1,
  exportedAt: '2026-12-21T12:00:00.000Z',
  records: [{ sourcePath: 'content/home.ts', payload: { title: 'Ridaos' }, updatedAt: '2026-12-21T12:00:00.000Z' }],
})

test('CMS backup validation accepts a valid versioned snapshot', () => {
  assert.equal(isCmsSnapshot(validSnapshot()), true)
  assert.equal(CMS_SNAPSHOT_MAX_BYTES, 5 * 1024 * 1024)
  assert.equal(CMS_SNAPSHOT_MAX_RECORDS, 200)
})

test('CMS backup validation rejects malformed dates and duplicate source paths', () => {
  const malformed = validSnapshot()
  malformed.records[0].updatedAt = 'yesterday'
  assert.equal(isCmsSnapshot(malformed), false)

  const duplicate = validSnapshot()
  duplicate.records.push({ ...duplicate.records[0] })
  assert.equal(isCmsSnapshot(duplicate), false)
})

test('CMS backup validation rejects oversized record lists and missing payloads', () => {
  const tooMany = validSnapshot()
  tooMany.records = Array.from({ length: CMS_SNAPSHOT_MAX_RECORDS + 1 }, (_, index) => ({
    sourcePath: `content/${index}.ts`, payload: {}, updatedAt: '2026-12-21T12:00:00.000Z',
  }))
  assert.equal(isCmsSnapshot(tooMany), false)

  const missingPayload = validSnapshot()
  delete missingPayload.records[0].payload
  assert.equal(isCmsSnapshot(missingPayload), false)
})
