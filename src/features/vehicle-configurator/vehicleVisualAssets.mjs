import { VEHICLE_COMBINATIONS } from './vehicleOptions.mjs'

// Original photographs are added only after rights and publication approval.
// Entries are keyed by combination ID and must point to a local asset.
export const APPROVED_VEHICLE_PHOTOS = Object.freeze({})

const APPROVED_SOURCES = new Set(['REAL_ORIGINAL_AUTHORIZED', 'AI_ENHANCED_ORIGINAL', 'STOCK_LICENSED', 'ORIGINAL_DESIGN_RENDER'])

export function getVehicleVisualAsset(id, photos = APPROVED_VEHICLE_PHOTOS) {
  if (!VEHICLE_COMBINATIONS.some((item) => item.id === id)) return null
  const photo = photos[id]
  if (photo && APPROVED_SOURCES.has(photo.source) && photo.rights === 'CLEARED' && photo.approval === 'APPROVED' &&
    typeof photo.path === 'string' && /^\/assets\/editorial\/vehicles\/[a-zA-Z0-9/_-]+\.(?:webp|avif|jpg|jpeg|png)$/.test(photo.path) &&
    !photo.path.includes('..') && typeof photo.evidence === 'string' && photo.evidence.trim()) {
    return { kind: 'approved', path: photo.path }
  }
  return { kind: 'concept', path: `/assets/editorial/vehicles/configurator-concepts/${id.toLowerCase()}.svg` }
}
