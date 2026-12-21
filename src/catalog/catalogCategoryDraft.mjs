const familyCategoryKeys = Object.freeze({
  dti: 'dtf',
  rotulacion: 'rotulacion',
  textil: 'textil',
  pegatinas: 'accesorios',
  tarjetas: 'papeleria',
  flyers: 'papeleria',
  'vinilo-impreso': 'materiales',
})

const familyCountByCategory = Object.entries(familyCategoryKeys).reduce((counts, [, categoryKey]) => {
  counts.set(categoryKey, (counts.get(categoryKey) ?? 0) + 1)
  return counts
}, new Map())

export function applyCatalogCategoryDraft(families, draftCategories) {
  if (!Array.isArray(families) || !Array.isArray(draftCategories)) return families

  const categoriesByKey = new Map(
    draftCategories
      .filter((category) => category && typeof category.key === 'string')
      .map((category) => [category.key, category]),
  )

  return families.map((family) => {
    if (!family || typeof family.id !== 'string') return family
    const categoryKey = familyCategoryKeys[family.id]
    if (!categoryKey) return family

    const category = categoriesByKey.get(categoryKey)
    if (!category) return family

    const useLabel = familyCountByCategory.get(categoryKey) === 1
    return {
      ...family,
      ...(useLabel && typeof category.label === 'string' && category.label.trim()
        ? { title: category.label.trim() }
        : {}),
      ...(typeof category.description === 'string' && category.description.trim()
        ? { shortDescription: category.description.trim() }
        : {}),
    }
  })
}
