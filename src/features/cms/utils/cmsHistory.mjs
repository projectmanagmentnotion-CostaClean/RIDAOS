export const CMS_HISTORY_LIMIT = 20

export function appendCmsHistory(history, sourcePath, revision, limit = CMS_HISTORY_LIMIT) {
  const current = Array.isArray(history[sourcePath]) ? history[sourcePath] : []
  return {
    ...history,
    [sourcePath]: [...current, revision].slice(-limit),
  }
}
