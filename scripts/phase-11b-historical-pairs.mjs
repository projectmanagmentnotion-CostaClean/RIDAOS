import { readFile, writeFile } from 'node:fs/promises'

// Visual triage of the local historical contact sheet. No publication approvals.
const evidence = JSON.parse(await readFile('docs/ridaos-cinematic-commerce/phase-11b-automotive-evidence.json', 'utf8'))
const byIndex = new Map(evidence.historical_references.map(item => [item.source_index, item]))
// Pair numbers correspond to the inspected contact sheet, not generated IDs.
const candidatePairs = new Set([4, 6, 17])
const sourceReviewPairs = new Set([3, 12])
const pairs = Array.from({ length: 20 }, (_, index) => {
  const number = index + 1
  const status = candidatePairs.has(number) ? 'CANDIDATE' : number === 14 ? 'REJECT_AS_PAIR'
    : sourceReviewPairs.has(number) ? 'SOURCE_REVIEW' : 'CONTEXT_REVIEW'
  const finding = status === 'CANDIDATE' ? 'Recognisable lateral and rear design; verify source, remove contacts and plates'
    : status === 'REJECT_AS_PAIR' ? 'Both views appear lateral; no matching rear view'
      : status === 'SOURCE_REVIEW' ? 'Rendered composition and vehicle identity require source checks'
        : 'Different framing or context; inspect private details and source at full size'
  const views = [byIndex.get(index * 2 + 1), byIndex.get(index * 2 + 2)]
  if (views.some(view => !view)) throw new Error('Missing historical reference')
  return {
    pair: String(index + 1).padStart(2, '0'),
    views: views.map(({ id, source_index, sha256, dimensions, view }) => ({ id, source_index, sha256, dimensions, view })),
    status, finding, rights: 'RIGHTS_PENDING', publication: 'NOT_APPROVED',
    configurator: 'NO_FIXED_CAMERA_COVERAGE_SET',
  }
})
await writeFile('docs/ridaos-cinematic-commerce/phase-11b-historical-pairs.json',
  JSON.stringify({ scope: 'Contact-sheet triage; individual full-resolution and rights review required', pairs }, null, 2) + '\n')
console.log(`PAIRS=${pairs.length} CANDIDATES=${pairs.filter(p => p.status === 'CANDIDATE').length}`)
