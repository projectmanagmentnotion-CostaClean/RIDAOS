export type VehicleVisualAsset = { kind: 'approved' | 'concept'; path: string }
export type VehiclePhoto = { source: string; rights: string; approval: string; evidence: string; path: string }
export const APPROVED_VEHICLE_PHOTOS: Readonly<Record<string, VehiclePhoto>>
export function getVehicleVisualAsset(id: string | null): VehicleVisualAsset | null
