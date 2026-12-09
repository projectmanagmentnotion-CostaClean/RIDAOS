import assert from 'node:assert/strict'
import test from 'node:test'
import {
  getVehicleQuoteHref,
  getVehicleSelectionFromHash,
  getVehicleSelectionHash,
  getVehicleSelectionSummary,
  getVehicleWhatsAppHref,
  VEHICLE_COMBINATIONS,
  VEHICLE_COVERAGES,
  VEHICLE_SIZES,
} from '../src/features/vehicle-configurator/vehicleOptions.mjs'
import { getVehicleConceptGeometry } from '../src/features/vehicle-configurator/vehicleConcept.mjs'

test('vehicle matrix contains each of the 16 size and coverage pairs once', () => {
  assert.equal(VEHICLE_SIZES.length, 4)
  assert.equal(VEHICLE_COVERAGES.length, 4)
  assert.equal(VEHICLE_COMBINATIONS.length, 16)
  assert.equal(new Set(VEHICLE_COMBINATIONS.map((option) => option.id)).size, 16)

  for (const size of VEHICLE_SIZES) {
    for (const coverage of VEHICLE_COVERAGES) {
      assert.ok(VEHICLE_COMBINATIONS.some((option) => option.size === size && option.coverage === coverage.id))
    }
  }
})

test('all 16 conceptual van visuals share the cab shape and vary body length with selected coverage overlay', () => {
  const visuals = VEHICLE_COMBINATIONS.map(({ size, coverage }) => getVehicleConceptGeometry(size, coverage))
  const cabShape = 'c16 0 29 7 39 20l70 91c6 8 9 18 9 28v25'
  assert.equal(new Set(visuals.map((visual) => `${visual.bodyPath}|${visual.coveragePath}`)).size, 16)
  assert.ok(visuals.every((visual) => visual.bodyPath.includes(cabShape)))
  assert.equal(new Set(VEHICLE_SIZES.map((size) => getVehicleConceptGeometry(size, null).wheel)).size, 4)
  assert.equal(new Set(VEHICLE_SIZES.map((size) => getVehicleConceptGeometry(size, null).bodyPath)).size, 4)
  assert.equal(getVehicleConceptGeometry('invalid', 'invalid').coveragePath, null)
})

test('conceptual coverage steps stay visually distinct and ordered without implying final measurements', () => {
  const [basic, partial, semiIntegral, integral] = VEHICLE_COVERAGES.map(({ id }) =>
    getVehicleConceptGeometry('L', id).coveragePath,
  )

  assert.match(basic, / 180h/)
  assert.match(partial, / 143h/)
  assert.match(semiIntegral, / 101h/)
  assert.equal(integral, getVehicleConceptGeometry('L', null).bodyPath)
  assert.equal(new Set([basic, partial, semiIntegral, integral]).size, 4)
})

test('unselected or invalid combinations cannot enter a quote or WhatsApp handoff', () => {
  assert.equal(getVehicleSelectionSummary(null, null), null)
  assert.equal(getVehicleQuoteHref('S', null), null)
  assert.equal(getVehicleWhatsAppHref(null, 'basica'), null)
  assert.equal(getVehicleQuoteHref('XXL', 'integral'), null)
})

test('quote handoff preserves vehicle size, coverage, and the rotulacion service', () => {
  const href = getVehicleQuoteHref('XL', 'semi-integral')
  assert.ok(href?.startsWith('#/presupuesto?'))

  const params = new URLSearchParams(href.slice(href.indexOf('?') + 1))
  assert.equal(params.get('service'), 'rotulacion')
  assert.equal(params.get('vehicleSize'), 'XL')
  assert.equal(params.get('coverage'), 'semi-integral')
})

test('vehicle selection survives returning from the quote route and ignores invalid query values', () => {
  const selectionHash = getVehicleSelectionHash('#/producto/rotulacion-furgonetas', 'XL', 'integral')
  assert.equal(selectionHash, '#/producto/rotulacion-furgonetas?vehicleSize=XL&coverage=integral')
  assert.deepEqual(getVehicleSelectionFromHash(selectionHash), { size: 'XL', coverage: 'integral' })
  assert.deepEqual(getVehicleSelectionFromHash('#/producto/rotulacion-furgonetas?vehicleSize=XXL&coverage=unknown'), { size: null, coverage: null })
})

test('WhatsApp handoff targets the confirmed Ridaos number with the selected summary', () => {
  const href = getVehicleWhatsAppHref('M', 'parcial')
  assert.ok(href?.startsWith('https://wa.me/34625660343?text='))

  const url = new URL(href)
  const message = url.searchParams.get('text')
  assert.match(message, /tamaño m/)
  assert.match(message, /cobertura parcial/)
  assert.match(message, /confirmar el modelo/)
})
