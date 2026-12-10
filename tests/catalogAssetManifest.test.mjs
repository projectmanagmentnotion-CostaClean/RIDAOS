import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import test from 'node:test'

const publicRoot = fileURLToPath(new URL('../public/', import.meta.url))
const catalogManifests = [
  '../src/features/catalog/catalogFamilies.ts',
  '../src/features/catalog/categoryContent.ts',
]

test('catalog family and category image paths resolve to files in public', () => {
  const missing = catalogManifests.flatMap((manifestPath) => {
    const sourcePath = new URL(manifestPath, import.meta.url)
    const source = readFileSync(sourcePath, 'utf8')
    const imagePaths = [...source.matchAll(/(?:image|heroImage):\s*'([^']+)'/g)]
      .map((match) => match[1])
      .filter((assetPath) => assetPath.startsWith('/assets/'))

    return imagePaths
      .map((assetPath) => ({ assetPath, localPath: `${publicRoot}${assetPath.slice(1).replaceAll('/', '\\')}` }))
      .filter(({ localPath }) => !existsSync(localPath))
      .map(({ assetPath }) => `${manifestPath}: ${assetPath}`)
  })

  assert.deepEqual(missing, [], `Catalog image paths missing from public:\n${missing.join('\n')}`)
})
