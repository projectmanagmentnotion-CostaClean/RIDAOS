import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

test('day and night studies share dimensions and have responsive WebP files', async () => {
  const manifest = JSON.parse(await readFile('src/lib/visualAssetManifest.json', 'utf8'))
  for (const width of [768, 1600]) {
    const files = []
    for (const mode of ['day', 'night']) {
      const url = `/assets/editorial/neons/neon-study-${mode}-r01-${width}.webp`
      assert.ok(manifest.available.some(item => item.path === url))
      const bytes = await readFile('public' + url)
      assert.equal(bytes.toString('ascii', 12, 16), 'VP8 ')
      assert.equal(bytes.readUInt16LE(26) & 0x3fff, width)
      files.push(bytes)
    }
    assert.equal(files[0].readUInt16LE(28) & 0x3fff, files[1].readUInt16LE(28) & 0x3fff)
    assert.notDeepEqual(files[0], files[1])
  }
})
