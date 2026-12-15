import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const manifest = JSON.parse(await readFile(path.join(root, 'src/lib/visualAssetManifest.json'), 'utf8'))

// Read image headers without decoding or modifying the source files.
function dimensions(bytes, extension) {
  if (extension === '.png' && bytes.length >= 24) return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)]
  if (extension === '.webp' && bytes.length >= 30 && bytes.toString('ascii', 0, 4) === 'RIFF') {
    const type = bytes.toString('ascii', 12, 16)
    if (type === 'VP8X') return [bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1]
    if (type === 'VP8 ') return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff]
    if (type === 'VP8L') {
      const bits = bytes.readUInt32LE(21)
      return [(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1]
    }
  }
  if (extension === '.jpg' || extension === '.jpeg') {
    let offset = 2
    while (offset + 9 < bytes.length) {
      if (bytes[offset++] !== 0xff) break
      const marker = bytes[offset++]
      if (marker === 0xff) { offset--; continue }
      if (marker === 0xd8 || marker === 0xd9) continue
      const length = bytes.readUInt16BE(offset)
      if (length < 2) break
      if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker)) {
        return [bytes.readUInt16BE(offset + 5), bytes.readUInt16BE(offset + 3)]
      }
      offset += length
    }
  }
  if (extension === '.svg') {
    const viewBox = bytes.toString('utf8').match(/viewBox=["']\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)\s*["']/i)
    if (viewBox) return [Number(viewBox[1]), Number(viewBox[2])]
  }
  return null
}

const physical = await Promise.all(manifest.available.map(async ({ path: url, provenance }) => {
  const bytes = await readFile(path.join(root, 'public', ...url.slice(1).split('/')))
  const extension = path.extname(url).toLowerCase()
  return {
    path: url,
    status: provenance === 'brand' || provenance === 'font' ? 'RIGHTS_PENDING' : 'CONCEPT_PENDING_APPROVAL',
    provenance,
    bytes: bytes.length,
    dimensions: dimensions(bytes, extension),
    sha256: createHash('sha256').update(bytes).digest('hex'),
  }
}))
const planned = manifest.planned.map(url => ({ path: url, status: 'MISSING' }))
const duplicates = Object.values(Object.groupBy(physical, entry => entry.sha256))
  .filter(group => group.length > 1).map(group => group.map(entry => entry.path))
const report = {
  scope: 'Repositorio público. Las dimensiones SVG corresponden a su viewBox. Los derechos y las aprobaciones requieren evidencia del propietario.',
  historicalVehicleLibrary: {
    count: 40,
    format: 'PNG screenshots',
    status: 'RIGHTS_PENDING',
    notes: 'Inspección local de 40 archivos distintos, aproximadamente 20 pares lateral/trasera. Incluyen marcas, teléfonos o matrículas visibles y encuadres variables. No se han incorporado a public.',
  },
  physical,
  planned,
  exactDuplicates: duplicates,
}
await writeFile(path.join(root, 'docs/ridaos-cinematic-commerce/phase-11-asset-audit.json'), `${JSON.stringify(report, null, 2)}\n`)
