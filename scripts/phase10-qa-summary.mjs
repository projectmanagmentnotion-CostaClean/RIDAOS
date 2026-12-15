import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const reportFile = process.argv[2]
if (!reportFile) throw new Error('Uso: node scripts/phase10-qa-summary.mjs <report.json>')
const report = JSON.parse(await readFile(reportFile, 'utf8'))
const results = report.routes.results
const grouped = Map.groupBy(results, (item) => item.route)
const rows = [...grouped].map(([route, cases]) => {
  const issues = cases.flatMap((item) => [
    ...(item.rendering.overflow ? ['desbordamiento'] : []),
    ...(item.rendering.h1OutsideViewport ? ['H1 fuera de límites'] : []),
    ...(item.rendering.brokenImages?.length ? ['imagen rota'] : []),
    ...(item.rendering.clippedControls?.length ? ['control recortado'] : []),
    ...(item.consoleErrors.length || item.exceptions.length ? ['error JS'] : []),
    ...(item.requests.failedLocal.length || item.requests.httpErrorsLocal.length ? ['error HTTP'] : []),
    ...(item.rendering.imagesMissingAlt || item.rendering.unnamedControls.length ? ['semántica por revisar'] : []),
    ...(item.screenshotError ? ['captura fallida'] : []),
  ])
  const perf = cases.find((item) => item.performance)?.performance
  const lcp = perf?.lcp?.startTimeMs
  if (perf?.cls > 0.1) issues.push('CLS de laboratorio elevado')
  return `| ${route} | ${cases.length} | ${issues.length ? [...new Set(issues)].join(', ') : 'Sin incidencias automáticas'} | ${lcp == null ? '—' : Math.round(lcp)} | ${perf?.cls?.toFixed(3) ?? '—'} | ${perf?.longTaskTbtProxyMs ?? '—'} |`
})
const output = [
  '# Phase 10 · QA renderizada', '',
  `Fuente: \`${path.basename(reportFile)}\`. Navegador ${report.chrome.product}. Build local compilado.`, '',
  'La columna de incidencias resume heurísticas automáticas. LCP, CLS y la aproximación de bloqueo proceden de una navegación local a 1440 px con movimiento reducido y caché desactivada. No son métricas de campo ni Lighthouse. El zoom real y la evaluación completa con lector de pantalla requieren revisión manual.', '',
  '| Ruta | Tamaños | Hallazgos automáticos | LCP ms | CLS | Bloqueo aprox. ms |',
  '| --- | ---: | --- | ---: | ---: | ---: |', ...rows, '',
  `Capturas: ${report.localArtifacts.screenshotCount}. Combinaciones de furgonetas: ${report.vehicleCombinations.selected}/16.`, '',
].join('\n')
await writeFile(process.argv[3] ?? 'docs/ridaos-cinematic-commerce/phase-10-rendered-qa.md', output)
