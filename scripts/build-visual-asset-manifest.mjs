import { readdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const publicRoot = path.join(root, 'public')
const collectFiles = async (directory) => {
  const entries = await readdir(directory, { withFileTypes: true })
  const files = await Promise.all(entries.map((entry) => {
    const location = path.join(directory, entry.name)
    return entry.isDirectory() ? collectFiles(location) : [location]
  }))
  return files.flat()
}
const files = (await collectFiles(path.join(publicRoot, 'assets')))
  .map((file) => `/${path.relative(publicRoot, file).split(path.sep).join('/')}`)
  .filter((file) => /\.(?:jpg|jpeg|png|webp|avif|svg|woff2?)$/i.test(file)).sort()
const declarations = await Promise.all([
  'src/features/product-options/data/productOptionDefinitions.ts',
  'src/motion/cinematic/cinematicAssets.ts',
  'src/infrastructure/storage/mock/mockProductTemplateRepository.ts',
].map((file) => readFile(path.join(root, file), 'utf8')))
const planned = [...new Set(declarations.flatMap((source) =>
  [...source.matchAll(/['"](\/assets\/[^'"\s]+)['"]/g)].map((match) => match[1]),
))].filter((file) => !files.includes(file)).sort()

const provenance = (file) => file.startsWith('/assets/editorial/')
  ? (file.startsWith('/assets/editorial/pilot-concepts/') ? 'ai-generated-concept' : file.endsWith('.svg') ? 'authored-concept' : 'provisional-concept')
  : file.startsWith('/assets/brand/') ? 'brand' : file.startsWith('/assets/fonts/') ? 'font' : 'project-asset'
const manifest = { available: files.map((file) => ({ path: file, provenance: provenance(file) })), planned }
await writeFile(path.join(root, 'src/lib/visualAssetManifest.json'), `${JSON.stringify(manifest, null, 2)}\n`)
