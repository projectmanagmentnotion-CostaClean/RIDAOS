import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

test('PPF responsive images retain the overlay aspect ratio', async () => {
  const manifest = JSON.parse(await readFile('src/lib/visualAssetManifest.json', 'utf8'))
  for (const width of [480, 768, 1600]) {
    const url = `/assets/editorial/ppf/ppf-panel-concept-r01-${width}.webp`
    assert.ok(manifest.available.some(item => item.path === url))
    const bytes = await readFile('public' + url)
    assert.equal(bytes.toString('ascii', 12, 16), 'VP8 ')
    assert.equal(bytes.readUInt16LE(26) & 0x3fff, width)
    const height = bytes.readUInt16LE(28) & 0x3fff
    assert.ok(Math.abs(height - width * 897 / 1752) <= 1)
  }
})
