export type VehicleSize = 'S' | 'M' | 'L' | 'XL'
export type VehicleCoverage = 'basica' | 'parcial' | 'semi-integral' | 'integral'

export const VEHICLE_SIZES: readonly VehicleSize[]
export const VEHICLE_COVERAGES: readonly { readonly id: VehicleCoverage; readonly label: string }[]
export const VEHICLE_COMBINATIONS: readonly {
  readonly id: string
  readonly size: VehicleSize
  readonly coverage: VehicleCoverage
  readonly coverageLabel: string
}[]

export function getVehicleSelectionFromHash(hash: string): { size: VehicleSize | null; coverage: VehicleCoverage | null }
export function getVehicleSelectionHash(hash: string, size: VehicleSize | null, coverage: VehicleCoverage | null): string
export function getVehicleSelectionSummary(size: VehicleSize | null, coverage: VehicleCoverage | null): string | null
export function getVehicleQuoteHref(size: VehicleSize | null, coverage: VehicleCoverage | null): string | null
export function getVehicleWhatsAppHref(size: VehicleSize | null, coverage: VehicleCoverage | null): string | null
