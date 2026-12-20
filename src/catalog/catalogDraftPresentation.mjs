/**
 * Apply the editorial fields that the local CMS preview supports to catalog
 * entries. Commercial and checkout fields deliberately remain sourced from
 * the catalog registry.
 */
export function applyCatalogDraftPresentation(entries, draftProducts) {
  if (!Array.isArray(entries) || !Array.isArray(draftProducts)) return entries

  const draftsById = new Map(
    draftProducts
      .filter((product) => product && typeof product.id === 'string')
      .map((product) => [product.id, product]),
  )

  return entries.map((entry) => {
    const draft = draftsById.get(entry.id)
    if (!draft) return entry

    return {
      ...entry,
      ...(typeof draft.name === 'string' ? { name: draft.name } : {}),
      ...(typeof draft.shortDescription === 'string' ? { shortDescription: draft.shortDescription } : {}),
    }
  })
}
