import assert from 'node:assert/strict'
import test from 'node:test'
import { getCmsZonePayload, mergeCmsZonePayload } from '../src/features/cms/utils/cmsZonePayload.mjs'

test('zone editor projects only its mapped section and preserves sibling content on edits', () => {
  const original = {
    homeHeroContent: { title: 'Hero' },
    homeMetricsContent: { count: 4 },
  }

  assert.deepEqual(getCmsZonePayload(original, 'homeHeroContent'), { title: 'Hero' })
  assert.deepEqual(mergeCmsZonePayload(original, 'homeHeroContent', { title: 'Updated' }), {
    homeHeroContent: { title: 'Updated' },
    homeMetricsContent: { count: 4 },
  })
})

test('unmapped documents retain the existing whole-payload editing behavior', () => {
  const payload = { title: 'Document' }
  assert.equal(getCmsZonePayload(payload), payload)
  assert.deepEqual(mergeCmsZonePayload(payload, undefined, { title: 'Changed' }), { title: 'Changed' })
})
