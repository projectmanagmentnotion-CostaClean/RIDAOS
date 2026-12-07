import { getWhatsAppHref } from '../../config/businessContact.mjs'

export const VEHICLE_SIZES = Object.freeze(['S', 'M', 'L', 'XL'])

export const VEHICLE_COVERAGES = Object.freeze([
  Object.freeze({ id: 'basica', label: 'Básica' }),
  Object.freeze({ id: 'parcial', label: 'Parcial' }),
  Object.freeze({ id: 'semi-integral', label: 'Semi-integral' }),
  Object.freeze({ id: 'integral', label: 'Integral' }),
])

export const VEHICLE_COMBINATIONS = Object.freeze(
  VEHICLE_SIZES.flatMap((size) => VEHICLE_COVERAGES.map((coverage) => Object.freeze({
    id: `${size}-${coverage.id}`,
    size,
    coverage: coverage.id,
    coverageLabel: coverage.label,
  }))),
)

export function getVehicleSelectionFromHash(hash) {
  const query = String(hash ?? '').split('?')[1] ?? ''
  const params = new URLSearchParams(query)
  const size = VEHICLE_SIZES.includes(params.get('vehicleSize')) ? params.get('vehicleSize') : null
  const coverage = VEHICLE_COVERAGES.some((item) => item.id === params.get('coverage'))
    ? params.get('coverage')
    : null

  return { size, coverage }
}

export function getVehicleSelectionHash(hash, size, coverage) {
  const route = String(hash ?? '#/producto/rotulacion-furgonetas').split('?')[0]
  const params = new URLSearchParams(String(hash ?? '').split('?')[1] ?? '')
  params.delete('vehicleSize')
  params.delete('coverage')
  if (VEHICLE_SIZES.includes(size)) params.set('vehicleSize', size)
  if (VEHICLE_COVERAGES.some((item) => item.id === coverage)) params.set('coverage', coverage)
  const query = params.toString()
  return query ? `${route}?${query}` : route
}

export function getVehicleSelectionSummary(size, coverage) {
  if (!VEHICLE_SIZES.includes(size)) return null
  const selectedCoverage = VEHICLE_COVERAGES.find((item) => item.id === coverage)
  if (!selectedCoverage) return null

  return `Rotulación de furgoneta · tamaño ${size} · cobertura ${selectedCoverage.label}`
}

export function getVehicleQuoteHref(size, coverage) {
  if (!getVehicleSelectionSummary(size, coverage)) return null

  const query = new URLSearchParams({
    service: 'rotulacion',
    vehicleSize: size,
    coverage,
  })
  return `#/presupuesto?${query.toString()}`
}

export function getVehicleWhatsAppHref(size, coverage) {
  const summary = getVehicleSelectionSummary(size, coverage)
  if (!summary) return null

  const message = `Hola, quiero solicitar presupuesto para ${summary.toLowerCase()}. Me gustaría confirmar el modelo del vehículo y el alcance con Ridaos Print.`
  return getWhatsAppHref(message)
}
