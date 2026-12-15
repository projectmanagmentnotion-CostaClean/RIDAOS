import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

test('wrapping study uses aligned dimensions and exposes a labeled keyboard control', async () => {
  const component = await readFile(new URL('../src/features/service-editorials/WrappingComparison.tsx', import.meta.url), 'utf8')
  const original = await readFile(new URL('../public/assets/editorial/pilot-concepts/wrapping-concept-r01.webp', import.meta.url))
  const study = await readFile(new URL('../public/assets/editorial/pilot-concepts/wrapping-colour-study-r01.webp', import.meta.url))
  assert.match(component, /type="range"/)
  assert.match(component, /label htmlFor=\{id\}/)
  assert.match(component, /aria-valuetext=/)
  assert.match(component, /Estudio de color sobre una misma imagen conceptual/)
  const dimensions = bytes => {
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF')
    if (bytes.toString('ascii', 12, 16) === 'VP8X') return [bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1]
    assert.equal(bytes.toString('ascii', 12, 16), 'VP8 ')
    return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff]
  }
  assert.deepEqual(dimensions(original), [1600, 900])
  assert.deepEqual(dimensions(study), dimensions(original))
})
