const MAX_COPY_LENGTH = 600

/** Merge only the two editorial header fields for the Home process zone. */
export function resolveHomeProcessPreview(fallback, draft) {
  if (!draft || typeof draft !== 'object' || Array.isArray(draft)) return fallback

  return {
    ...fallback,
    eyebrow: typeof draft.eyebrow === 'string' && draft.eyebrow.length <= MAX_COPY_LENGTH
      ? draft.eyebrow
      : fallback.eyebrow,
    title: typeof draft.title === 'string' && draft.title.length <= MAX_COPY_LENGTH
      ? draft.title
      : fallback.title,
  }
}
