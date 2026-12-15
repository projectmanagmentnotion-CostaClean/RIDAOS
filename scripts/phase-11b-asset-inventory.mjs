import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// Read-only source inspection. No network access, image editing or publication.
const root = fileURLToPath(new URL('../', import.meta.url))
const manifest = JSON.parse(await readFile(path.join(root, 'src/lib/visualAssetManifest.json'), 'utf8'))
const oldAudit = JSON.parse(await readFile(path.join(root, 'docs/ridaos-cinematic-commerce/phase-11-asset-audit.json'), 'utf8'))
const previous = new Map(oldAudit.physical.map(item => [item.path, item]))
const listed = new Map(manifest.available.map(item => [item.path, item]))
const families = {
  home: ['home', '#/'],
  dti: ['dti', '#/producto/dti-por-metro'],
  stickers: ['stickers', '#/producto/pegatinas-personalizadas'],
  textile: ['textile', '#/producto/textil-personalizado'],
  vehicles: ['vans', '#/producto/rotulacion-furgonetas'],
  wrapping: ['wrapping', '#/servicios/wrapping'],
  ppf: ['ppf', '#/servicios/ppf'],
  'commercial-signage': ['commercial-signage', '#/servicios/rotulacion-comercial'],
  neons: ['neons', '#/servicios/neones'],
  'large-format': ['large-format', '#/servicios/lonas-carteleria'],
  storefronts: ['storefronts', '#/servicios/escaparates'],
  'graphic-design': ['graphic-design', '#/servicios/diseno-grafico'],
  print: ['print', '#/catalogo'],
  brand: ['brand', 'global navigation and brand'],
  'pilot-concepts': ['pilot', 'editorial service cards and selected heroes'],
  fonts: ['fonts', 'global typography'],
}

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = await Promise.all(entries.map(entry => entry.isDirectory()
    ? walk(path.join(dir, entry.name)) : path.join(dir, entry.name)))
  return files.flat()
}

function dimensions(bytes, ext) {
  if (ext === '.png' && bytes.length >= 24) return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)]
  if (ext === '.webp' && bytes.toString('ascii', 0, 4) === 'RIFF') {
    const type = bytes.toString('ascii', 12, 16)
    if (type === 'VP8X') return [bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1]
    if (type === 'VP8 ') return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff]
    if (type === 'VP8L') {
      const bits = bytes.readUInt32LE(21)
      return [(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1]
    }
  }
  if (ext === '.jpg' || ext === '.jpeg') {
    for (let offset = 2; offset + 9 < bytes.length;) {
      if (bytes[offset++] !== 0xff) break
      const marker = bytes[offset++]
      if (marker === 0xff) { offset--; continue }
      if (marker === 0xd8 || marker === 0xd9) continue
      const size = bytes.readUInt16BE(offset)
      if (size < 2) break
      if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker)) {
        return [bytes.readUInt16BE(offset + 5), bytes.readUInt16BE(offset + 3)]
      }
      offset += size
    }
  }
  if (ext === '.svg') {
    const match = bytes.toString().match(/viewBox=["']\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)\s*["']/i)
    if (match) return [Number(match[1]), Number(match[2])]
  }
  return null
}

const sourceFiles = (await walk(path.join(root, 'src'))).filter(file => /\.(tsx?|mjs|css)$/.test(file))
const sourceText = await Promise.all(sourceFiles.map(async file => ({
  file: path.relative(root, file).replaceAll('\\', '/'),
  text: await readFile(file, 'utf8'),
})))
const files = (await walk(path.join(root, 'public/assets'))).sort()
const records = await Promise.all(files.map(async file => {
  const url = '/' + path.relative(path.join(root, 'public'), file).replaceAll('\\', '/')
  const bytes = await readFile(file)
  const ext = path.extname(file).toLowerCase()
  const folder = url.split('/')[3]
  const [family, page] = families[folder] ?? [folder, null]
  const licenseFile = url === '/assets/fonts/OFL-Anybody.txt'
  const source = licenseFile ? 'bundled-license' : listed.get(url)?.provenance ?? 'unclassified'
  const responsiveParent = url.includes('/pilot-concepts/') && /-(480|768)\.webp$/.test(url)
    ? url.replace(/-(480|768)\.webp$/, '.webp') : null
  const referenceUrl = responsiveParent ?? url
  const isImage = ['.jpg', '.jpeg', '.png', '.webp', '.svg', '.avif'].includes(ext)
  const classification = licenseFile ? 'LICENSE_NOTICE' : source === 'ai-generated-concept' ? 'AI_CONCEPT'
    : source === 'authored-concept' ? 'ORIGINAL_DESIGN_RENDER'
    : source === 'provisional-concept' ? 'OWNER_APPROVAL_PENDING'
      : 'RIGHTS_PENDING'
  return {
    assetId: url.slice(1).replaceAll('/', '-'),
    family, page, usage: isImage ? (folder === 'home' ? 'hero and service references' : 'hero, card or study; verify individual references') : 'supporting file',
    original: url, provenance: source, classification,
    sourceEvidence: licenseFile ? 'SIL Open Font License 1.1 notice for Anybody' : source === 'unclassified' ? 'Not listed in visual manifest' : 'src/lib/visualAssetManifest.json',
    references: [...sourceText.filter(entry => entry.text.includes(referenceUrl)).map(entry => entry.file),
      ...(url.includes('/configurator-concepts/') ? ['src/features/vehicle-configurator/vehicleVisualAssets.mjs'] : [])],
    rights: licenseFile ? 'LICENSE_NOTICE_PRESENT' : 'RIGHTS_PENDING', approval: licenseFile ? 'NOT_APPLICABLE' : 'OWNER_APPROVAL_PENDING',
    format: ext.slice(1), dimensions: dimensions(bytes, ext), bytes: bytes.length,
    sha256: createHash('sha256').update(bytes).digest('hex'),
    quality: isImage ? 'concept or brand reference; visual review required' : 'supporting file',
    replaces: null, derivedFrom: responsiveParent, priority: ['home', 'dti', 'vans', 'wrapping', 'ppf'].includes(family) ? 'P1' : 'P2',
    improvement: isImage ? 'verify source rights and visual fidelity before final use' : 'verify license',
    motion: ['vans', 'wrapping', 'ppf', 'neons', 'home'].includes(family) ? 'review alignment and reduced motion' : 'none identified',
    responsive: folder === 'home' ? 'WebP desktop and portrait derivatives' : 'verify crop in rendered QA',
    matchesPhase11: previous.get(url)?.sha256 === createHash('sha256').update(bytes).digest('hex'),
  }
}))
const missing = manifest.planned.map(url => {
  const folder = url.split('/')[3]
  const [family, page] = families[folder] ?? [folder, null]
  return {
    assetId: url.slice(1).replaceAll('/', '-'),
    family, page, usage: 'planned reference; not requested by browser',
    original: url, provenance: 'planned in visual manifest', classification: 'MISSING',
    rights: 'RIGHTS_PENDING', approval: 'OWNER_APPROVAL_PENDING',
    format: path.extname(url).slice(1), dimensions: null, bytes: null, sha256: null,
    priority: 'P2', replaces: null, improvement: 'supply authorized asset or retire reference',
    references: sourceText.filter(entry => entry.text.includes(url)).map(entry => entry.file),
  }
})
const report = {
  scope: 'public/assets and existing visual manifest only; rights and AI provenance require owner verification. SVG dimensions are viewBox units.',
  generatedBy: 'node scripts/phase-11b-asset-inventory.mjs',
  physical: records, planned: missing,
  exactDuplicates: Object.values(Object.groupBy(records, item => item.sha256)).filter(group => group.length > 1).map(group => group.map(item => item.original)),
}
await writeFile(path.join(root, 'docs/ridaos-cinematic-commerce/phase-11b-asset-inventory.json'), JSON.stringify(report, null, 2) + '\n')
console.log(`PHYSICAL=${records.length} PLANNED=${missing.length} UNLISTED=${records.filter(r => r.provenance === 'unclassified').length}`)
