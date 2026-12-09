export interface VehicleConceptGeometry {
  rear: number
  wheel: number
  bodyPath: string
  coveragePath: string | null
}

export function getVehicleConceptGeometry(
  size: string | null,
  coverage: string | null,
): VehicleConceptGeometry
