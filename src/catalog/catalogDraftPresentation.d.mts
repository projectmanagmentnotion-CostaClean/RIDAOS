export function applyCatalogDraftPresentation<T extends { id: string; name: string; shortDescription: string }>(
  entries: T[],
  draftProducts: unknown,
): T[]
