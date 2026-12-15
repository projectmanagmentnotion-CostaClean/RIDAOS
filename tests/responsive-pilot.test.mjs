import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, stat } from 'node:fs/promises'

// Check the public files named by the responsive helper without a TS runtime.
test('all generic pilot variants have measured widths and manifest entries', async () => {
  const manifest = JSON.parse(await readFile('src/lib/visualAssetManifest.json', 'utf8'))
  const paths = new Set(manifest.available.map(item => item.path))
  const names = ['dti-concept', 'signage-concept', 'stickers-concept', 'textile-concept',
    'van-compact-concept', 'van-large-concept', 'van-master-concept', 'wrapping-concept', 'wrapping-colour-study']
  for (const name of names) {
    for (const width of [480, 768, 1600]) {
      const suffix = width === 1600 ? '' : `-${width}`
      const url = `/assets/editorial/pilot-concepts/${name}-r01${suffix}.webp`
      assert.ok(paths.has(url), url)
      const bytes = await readFile('public' + url)
      assert.equal(bytes.toString('ascii', 0, 4), 'RIFF')
      assert.equal(bytes.toString('ascii', 12, 16), 'VP8 ')
      assert.equal(bytes.readUInt16LE(26) & 0x3fff, width)
      assert.ok((await stat('public' + url)).size > 0)
    }
  }
})
