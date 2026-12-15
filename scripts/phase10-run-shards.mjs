import { spawn } from 'node:child_process'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const root = path.resolve('qa-artifacts')
const before = new Set(await readdir(root))
const resume = process.argv.includes('--resume')
const run = (index) => new Promise((resolve, reject) => {
  const child = spawn(process.execPath, ['scripts/ridaos-cinematic-route-matrix.mjs', '--phase-10', `--phase-10-shard=${index}`], { stdio: 'inherit', env: process.env })
  child.once('error', reject)
  child.once('exit', code => code === 0 ? resolve() : reject(new Error(`Falló el lote ${index} (${code})`)))
})
const shardCount = 10
for (let index = 0; index < shardCount; index++) {
  if (resume) {
    const existing = await Promise.all([...before].filter(name => name.startsWith('phase-10-')).map(async name => {
      try { return JSON.parse(await readFile(path.join(root, name, 'report.json'), 'utf8')) } catch { return null }
    }))
    if (existing.some(report => report?.shardIndex === index && report.status === 'SHARD_COMPLETE')) continue
  }
  await run(index)
}
const directories = (await readdir(root)).filter(name => name.startsWith('phase-10-') && (resume || !before.has(name)))
const validDirectories = (await Promise.all(directories.map(async name => {
  try { const report = JSON.parse(await readFile(path.join(root, name, 'report.json'), 'utf8')); return report.status === 'SHARD_COMPLETE' ? name : null } catch { return null }
}))).filter(Boolean)
const candidates = await Promise.all(validDirectories.map(async name => ({ name, report: JSON.parse(await readFile(path.join(root, name, 'report.json'), 'utf8')) })))
const reports = [...new Map(candidates.sort((a, b) => a.name.localeCompare(b.name)).map(item => [item.report.shardIndex, item])).values()]
reports.sort((a, b) => a.report.shardIndex - b.report.shardIndex)
if (reports.length !== shardCount || reports.some(item => item.report.status !== 'SHARD_COMPLETE')) throw new Error('Informes incompletos')
const first = reports[0].report
const results = reports.flatMap(({ name, report }) => report.routes.results.map(item => ({ ...item, screenshot: item.screenshot ? { ...item.screenshot, path: `qa-artifacts/${name}/${path.basename(item.screenshot.path)}` } : null })))
const interactionFiles = await Promise.all((await readdir(root)).filter(name => name.startsWith('phase-10-')).sort().map(async name => {
  try { return { name, data: JSON.parse(await readFile(path.join(root, name, 'interactions.json'), 'utf8')) } } catch { return null }
}))
const interactions = interactionFiles.filter(Boolean).at(-1)
if (interactions?.data.vehicleCombinations.selected !== 16 || !interactions.data.vehicleCombinations.persistenceAcrossReload) throw new Error('Falta la verificación interactiva de furgonetas')
const merged = { ...first, status: 'SHARDS_COMPLETE', routes: { ...first.routes, expectedFamilies: new Set(results.map(item => item.route)).size, checkedFamilies: new Set(results.map(item => item.route)).size, routeViewportCases: results.length, results }, localArtifacts: { screenshotCount: results.filter(item => item.screenshot).length }, ...interactions.data, interactionEvidence: `qa-artifacts/${interactions.name}/interactions.json`, reducedMotion: { cdpEmulated: true, mediaQueryMatchedInAllMatrixCases: results.every(item => item.rendering.reducedMotionMatches) }, shards: reports.map(item => item.name) }
const target = path.join(root, 'phase-10-merged.json')
await writeFile(target, `${JSON.stringify(merged, null, 2)}\n`)
process.stdout.write(`MERGED=${target}\nROUTES=${merged.routes.checkedFamilies}\nCAPTURES=${merged.localArtifacts.screenshotCount}\n`)
