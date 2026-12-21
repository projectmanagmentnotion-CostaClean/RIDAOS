type CatalogCategoryDraft = {
  key: string
  label?: string
  description?: string
}

export function applyCatalogCategoryDraft<T extends { id?: string }>(
  families: readonly T[],
  draftCategories: readonly CatalogCategoryDraft[],
): T[]
