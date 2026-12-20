import assert from 'node:assert/strict'
import test from 'node:test'
import { getCmsZonePage } from '../src/features/cms/components/cmsPagination.mjs'

test('CMS zone pages stay bounded and expose the correct range', () => {
  const zones = Array.from({ length: 19 }, (_, id) => ({ id }))

  const first = getCmsZonePage(zones, 0)
  const second = getCmsZonePage(zones, 1)
  const third = getCmsZonePage(zones, 2)

  assert.equal(first.pageZones.length, 8)
  assert.deepEqual(first.pageZones.map(({ id }) => id), [0, 1, 2, 3, 4, 5, 6, 7])
  assert.equal(first.startIndex, 0)
  assert.equal(second.startIndex, 8)
  assert.deepEqual(third.pageZones.map(({ id }) => id), [16, 17, 18])
  assert.equal(third.pageCount, 3)
})

test('CMS pagination clamps after a filter shortens the result set', () => {
  const page = getCmsZonePage([{ id: 'one' }, { id: 'two' }], 4)

  assert.equal(page.currentPage, 0)
  assert.equal(page.pageCount, 1)
  assert.equal(page.pageZones.length, 2)
})
