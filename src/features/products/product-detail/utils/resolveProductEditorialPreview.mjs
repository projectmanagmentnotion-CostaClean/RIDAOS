const MAX_COPY_LENGTH = 2_000
const MAX_EDITORIAL_ROWS = 12

function safeCopy(value, fallback) {
  return typeof value === 'string' && value.length <= MAX_COPY_LENGTH ? value : fallback
}

function safeCopyList(value, fallback) {
  if (!Array.isArray(value) || value.length > MAX_EDITORIAL_ROWS) return fallback
  if (!value.every((item) => typeof item === 'string' && item.length <= MAX_COPY_LENGTH)) return fallback
  return [...value]
}

function mergeTextRows(fallbackRows, draftRows, fields) {
  if (!Array.isArray(draftRows) || draftRows.length > MAX_EDITORIAL_ROWS) return fallbackRows

  return draftRows.flatMap((draftRow, index) => {
    const fallbackRow = fallbackRows[index]
    if (!fallbackRow) return []
    if (!draftRow || typeof draftRow !== 'object' || Array.isArray(draftRow)) return [fallbackRow]

    const next = { ...fallbackRow }
    for (const field of fields) next[field] = safeCopy(draftRow[field], fallbackRow[field])
    if (fields.includes('bullets')) next.bullets = safeCopyList(draftRow.bullets, fallbackRow.bullets)
    if (fields.includes('items')) next.items = safeCopyList(draftRow.items, fallbackRow.items)
    return [next]
  })
}

/** Apply only bounded editorial copy from a local CMS product draft. */
export function resolveProductEditorialPreview(fallback, draft) {
  if (!fallback || !draft || typeof draft !== 'object' || Array.isArray(draft)) return fallback

  return {
    ...fallback,
    faqTitle: safeCopy(draft.faqTitle, fallback.faqTitle),
    fallbackEyebrow: safeCopy(draft.fallbackEyebrow, fallback.fallbackEyebrow),
    fallbackTitle: safeCopy(draft.fallbackTitle, fallback.fallbackTitle),
    fallbackDescription: safeCopy(draft.fallbackDescription, fallback.fallbackDescription),
    heroStickerWords: safeCopyList(draft.heroStickerWords, fallback.heroStickerWords),
    supportSections: mergeTextRows(fallback.supportSections, draft.supportSections, ['label', 'title', 'items']),
    storyBlocks: mergeTextRows(fallback.storyBlocks, draft.storyBlocks, ['eyebrow', 'title', 'description', 'bullets']),
    galleryFrames: mergeTextRows(fallback.galleryFrames, draft.galleryFrames, ['label', 'title', 'description']),
    processSteps: mergeTextRows(fallback.processSteps, draft.processSteps, ['title', 'description']),
  }
}
