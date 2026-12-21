const MAX_COPY_LENGTH = 600

export function resolveHomePreparationPreview(fallback, draft) {
  if (!draft || typeof draft !== 'object' || Array.isArray(draft)) return fallback
  return {
    ...fallback,
    uploadTitle: typeof draft.uploadTitle === 'string' && draft.uploadTitle.length <= MAX_COPY_LENGTH
      ? draft.uploadTitle
      : fallback.uploadTitle,
    trustTitle: typeof draft.trustTitle === 'string' && draft.trustTitle.length <= MAX_COPY_LENGTH
      ? draft.trustTitle
      : fallback.trustTitle,
  }
}
