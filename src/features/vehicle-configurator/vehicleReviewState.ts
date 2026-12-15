export type VisualDecision = 'pending' | 'accept' | 'revise' | 'reject'
export type ReviewEntry = { visual: VisualDecision; note: string }
export type ReviewEntries = Record<string, ReviewEntry>

const decisions = new Set<VisualDecision>(['pending', 'accept', 'revise', 'reject'])
export const reviewStorageKey = 'ridaos-phase11b-local-visual-review-v1'
// SHA-256 of JSON.stringify(recovered.map(({id, variants}) =>
//   [id, variants.desktop.sha256, variants.mobile.sha256])) in the evidence file.
export const previewReviewRevision = '2de215211e68309dff1107ce55ce660d6167b6d7c5293cd761018024dd49d09d'
export const previewReviewStorageKey = `ridaos-phase11b-preview-review-${previewReviewRevision}`

export function parseReviewEntries(raw: string | null): ReviewEntries {
  if (!raw) return {}
  try {
    const data: unknown = JSON.parse(raw)
    if (!data || typeof data !== 'object' || Array.isArray(data)) return {}
    return Object.fromEntries(Object.entries(data).flatMap(([id, entry]) => {
      if (!/^vehicle-(0[1-9]|1[0-2])$/.test(id) || !entry || typeof entry !== 'object') return []
      const { visual, note } = entry as Partial<ReviewEntry>
      if (!visual || !decisions.has(visual)) return []
      return [[id, { visual, note: typeof note === 'string' ? note.slice(0, 1000) : '' }]]
    }))
  } catch {
    return {}
  }
}

export function reviewExport(entries: ReviewEntries) {
  return { version: 1, scope: 'local-visual-review', rightsApproval: 'not-recorded', entries }
}

export function previewReviewExport(entries: ReviewEntries) {
  return { version: 2, scope: 'protected-preview-privacy-review', revision: previewReviewRevision,
    rightsApproval: 'owner-confirmed-preview-only', entries }
}
