const MAX_COPY_LENGTH = 600

export function resolveHomeEditorialPreview(fallback, draft) {
  if (!draft || typeof draft !== 'object' || Array.isArray(draft)) return fallback
  return {
    ...fallback,
    primaryTitle: typeof draft.primaryTitle === 'string' && draft.primaryTitle.length <= MAX_COPY_LENGTH
      ? draft.primaryTitle
      : fallback.primaryTitle,
    secondaryTitle: typeof draft.secondaryTitle === 'string' && draft.secondaryTitle.length <= MAX_COPY_LENGTH
      ? draft.secondaryTitle
      : fallback.secondaryTitle,
  }
}
