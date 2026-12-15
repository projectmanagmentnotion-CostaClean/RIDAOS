import { spawn } from 'node:child_process'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const root = path.resolve('qa-artifacts')
const runOnce = (args) => new Promise((resolve, reject) => {
  const child = spawn(process.execPath, ['scripts/ridaos-cinematic-route-matrix.mjs', '--phase-11', ...args], { stdio: 'inherit', env: process.env })
  child.once('error', reject)
  child.once('exit', code => code === 0 ? resolve() : reject(new Error(`QA terminó con código ${code}`)))
})
const run = async (args) => {
  try { await runOnce(args) } catch { await runOnce(args) }
}
const resumeFile = process.argv.find(arg => arg.startsWith('--resume-manifest='))?.split('=')[1]
const before = new Set(await readdir(root))
const priorNames = resumeFile ? JSON.parse(await readFile(resumeFile, 'utf8')) : []
const mergeOnly = process.argv.includes('--merge-only')
if (!resumeFile && !mergeOnly) {
  await run(['--interaction-only'])
  await run(['--narrow-reflow-only'])
}
const priorShards = await Promise.all(priorNames.map(async name => {
  try { return JSON.parse(await readFile(path.join(root, name, 'report.json'), 'utf8')).shardIndex } catch { return null }
}))
for (let index = 0; index < 10; index++) if (!mergeOnly && !priorShards.includes(index)) await run([`--phase-10-shard=${index}`])
const directories = [...priorNames, ...(await readdir(root)).filter(name => name.startsWith('phase-11-') && !before.has(name))].sort()
const records = await Promise.all(directories.map(async name => {
  for (const file of ['report.json', 'interactions.json', 'narrow-reflow-report.json']) {
    try { return { name, file, data: JSON.parse(await readFile(path.join(root, name, file), 'utf8')) } } catch { /* next evidence type */ }
  }
  return null
}))
const shards = records.filter(record => record?.data.status === 'SHARD_COMPLETE').sort((a, b) => a.data.shardIndex - b.data.shardIndex)
const interaction = records.find(record => record?.file === 'interactions.json')
const reflow = records.find(record => record?.file === 'narrow-reflow-report.json')
if (shards.length !== 10 || interaction?.data.vehicleCombinations.selected !== 16 || !reflow) throw new Error('Evidencia QA incompleta')
const results = shards.flatMap(({ name, data }) => data.routes.results.map(item => ({
  ...item, screenshot: item.screenshot ? { ...item.screenshot, path: `qa-artifacts/${name}/${path.basename(item.screenshot.path)}` } : null,
})))
const merged = { ...shards[0].data, status: 'SHARDS_COMPLETE', routes: { ...shards[0].data.routes, expectedFamilies: new Set(results.map(x => x.route)).size, checkedFamilies: new Set(results.map(x => x.route)).size, routeViewportCases: results.length, results }, ...interaction.data, reflow: reflow.data.summary, localArtifacts: { screenshotCount: results.filter(x => x.screenshot).length }, evidenceDirectories: directories }
await writeFile(path.join(root, 'phase-11-merged.json'), JSON.stringify(merged, null, 2))
console.log(`PHASE11_ROUTES=${merged.routes.checkedFamilies} CAPTURES=${merged.localArtifacts.screenshotCount}`)
