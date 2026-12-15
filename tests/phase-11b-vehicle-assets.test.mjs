import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { VEHICLE_COMBINATIONS } from '../src/features/vehicle-configurator/vehicleOptions.mjs'
import { getVehicleVisualAsset } from '../src/features/vehicle-configurator/vehicleVisualAssets.mjs'

test('las 16 ilustraciones conceptuales existen y son distintas', async () => {
  const paths = VEHICLE_COMBINATIONS.map(({ id }) => getVehicleVisualAsset(id).path)
  assert.equal(new Set(paths).size, 16)
  const images = await Promise.all(paths.map((path) => readFile(new URL(`../public${path}`, import.meta.url), 'utf8')))
  assert.equal(new Set(images).size, 16)
  for (const image of images) assert.match(image, /<title>Ilustración conceptual/)
  assert.equal((await readdir(new URL('../public/assets/editorial/vehicles/configurator-concepts/', import.meta.url))).length, 16)
})

test('solo fotografías locales con derechos y aprobación documentados sustituyen conceptos', () => {
  const id = 'S-basica'
  const photo = { source: 'REAL_ORIGINAL_AUTHORIZED', rights: 'CLEARED', approval: 'APPROVED', evidence: 'approval-record', path: '/assets/editorial/vehicles/approved/s-basica.webp' }
  assert.equal(getVehicleVisualAsset(id, { [id]: photo }).kind, 'approved')
  for (const change of [{ rights: 'PENDING' }, { approval: 'PENDING' }, { evidence: '' }, { source: 'CONCEPT' }, { path: 'https://example.com/image.webp' }, { path: '/assets/editorial/vehicles/../secret.webp' }]) {
    assert.equal(getVehicleVisualAsset(id, { [id]: { ...photo, ...change } }).kind, 'concept')
  }
  assert.equal(getVehicleVisualAsset('unknown'), null)
})
