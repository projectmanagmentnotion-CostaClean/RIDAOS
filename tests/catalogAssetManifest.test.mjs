import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import manifest from '../src/lib/visualAssetManifest.json' with { type: 'json' }
import { resolveVisualAsset } from '../src/lib/visualAssets.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const publicRoot = path.join(root, 'public')
const walk = (directory) => readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
  const file = path.join(directory, entry.name)
  return entry.isDirectory() ? walk(file) : [file]
})
const publicPath = (file) => `/${path.relative(publicRoot, file).split(path.sep).join('/')}`
const sources = walk(path.join(root, 'src')).filter((file) => /\.(?:tsx?|css|mjs)$/.test(file))
const available = new Set(manifest.available.map((asset) => asset.path))
const planned = new Set(manifest.planned)

test('visual manifest matches every physical public asset on this platform', () => {
  const physical = walk(path.join(publicRoot, 'assets'))
    .map(publicPath)
    .filter((file) => /\.(?:jpg|jpeg|png|webp|avif|svg|woff2?)$/i.test(file))
    .sort()
  assert.deepEqual([...available].sort(), physical)
  assert.equal(available.size, manifest.available.length)
  for (const asset of manifest.available) {
    assert.ok(asset.provenance, `Missing provenance: ${asset.path}`)
    assert.ok(existsSync(path.join(publicRoot, ...asset.path.slice(1).split('/'))))
  }
})

test('all source and CSS asset references are available or explicitly planned', () => {
  const unknown = []
  for (const file of sources) {
    const source = readFileSync(file, 'utf8')
    for (const match of source.matchAll(/\/assets\/[\w./-]+\.(?:jpg|jpeg|png|webp|avif|svg|woff2?|pdf|ai|cdr)\b/gi)) {
      const asset = match[0]
      if (!available.has(asset) && !planned.has(asset)) unknown.push(`${path.relative(root, file)}: ${asset}`)
    }
  }
  assert.deepEqual(unknown, [])
  for (const asset of planned) {
    assert.equal(available.has(asset), false, `Planned asset is already available: ${asset}`)
    assert.equal(resolveVisualAsset(asset), undefined)
  }
  for (const asset of available) assert.equal(resolveVisualAsset(asset), asset)
})
