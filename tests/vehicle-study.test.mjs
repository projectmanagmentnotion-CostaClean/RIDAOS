import test from 'node:test'
import assert from 'node:assert/strict'
import { stat } from 'node:fs/promises'
import { getVehicleStudy } from '../src/features/vehicle-configurator/vehicleStudy.mjs'
import { VEHICLE_COVERAGES } from '../src/features/vehicle-configurator/vehicleOptions.mjs'

test('generic vehicle studies share a base and distinguish four coverages per size', async () => {
  for (const size of ['S', 'M', 'L']) {
    const studies = VEHICLE_COVERAGES.map(({ id }) => getVehicleStudy(size, id))
    assert.equal(new Set(studies.map(study => study.image)).size, 1)
    assert.equal(new Set(studies.map(study => study.paths.join('|'))).size, 4)
    assert.deepEqual(studies.map(study => study.paths.length), [1, 1, 3, 4])
    assert.ok((await stat('public' + studies[0].image)).size > 0)
    assert.ok(studies.every(study => study.paths.every(path => /^M[\d LZ]+$/.test(path))))
  }
  assert.equal(getVehicleStudy('XL', 'integral'), null)
  assert.equal(getVehicleStudy('S', 'invalid'), null)
  assert.equal(getVehicleStudy(null, null), null)
})
