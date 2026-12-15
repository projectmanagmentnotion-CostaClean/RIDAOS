import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const evidence = read('../docs/ridaos-cinematic-commerce/phase-11b-originals-evidence.json')
const catalog = read('../src/features/vehicle-configurator/automotiveConcepts.json')

test('all originals and visible commercial contacts are cleared for private Preview only', () => {
  assert.equal(evidence.assets.length, 12)
  assert.equal(catalog.length, 12)
  for (const asset of evidence.assets) {
    assert.match(asset.sourceSha256, /^[a-f0-9]{64}$/)
    assert.equal(catalog.find(item => item.id === asset.id)?.previewEligible, asset.previewEligible)
    assert.equal(asset.rights, 'OWNER_CONFIRMED_PRIVATE_PREVIEW')
    assert.equal(asset.contactAuthorization, 'OWNER_CONFIRMED_PRIVATE_PREVIEW')
    for (const variant of Object.values(asset.variants)) assert.match(variant.sha256, /^[a-f0-9]{64}$/)
  }
  assert.equal(catalog.filter(item => item.previewEligible).length, 12)
})
