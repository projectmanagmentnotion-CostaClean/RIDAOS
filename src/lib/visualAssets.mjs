import manifest from './visualAssetManifest.json' with { type: 'json' }

const available = new Set(manifest.available.map((asset) => asset.path))

// Planned paths remain in the asset inventory and must never be requested by the browser.
export function resolveVisualAsset(path) {
  return typeof path === 'string' && available.has(path) ? path : undefined
}
