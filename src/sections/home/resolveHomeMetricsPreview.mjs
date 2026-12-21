const MAX_COPY_LENGTH = 600

/** Allow labels and notes to be previewed; metric values remain application-owned. */
export function resolveHomeMetricsPreview(fallback, draft) {
  if (!Array.isArray(draft)) return fallback

  return fallback.map((metric, index) => {
    const copy = draft[index]
    if (!copy || typeof copy !== 'object' || Array.isArray(copy)) return metric

    const safeText = (value, original) =>
      typeof value === 'string' && value.length <= MAX_COPY_LENGTH ? value : original

    return {
      ...metric,
      label: safeText(copy.label, metric.label),
      note: safeText(copy.note, metric.note),
    }
  })
}
