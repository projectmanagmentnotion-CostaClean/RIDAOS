const productSectionFields = {
  hero: ['fallbackEyebrow', 'fallbackTitle', 'fallbackDescription', 'heroStickerWords'],
  gallery: ['galleryFrames'],
  configurator: ['supportSections'],
  story: ['storyBlocks', 'processSteps'],
  recommendations: ['recommendations'],
  faq: ['faqTitle'],
  'final-cta': ['finalCta'],
}

const catalogSectionFields = {
  products: ['id', 'name', 'description', 'shortDescription'],
  categories: ['label', 'description'],
}

function getProductSection(key) {
  const prefix = 'product-section:'
  return typeof key === 'string' && key.startsWith(prefix) ? key.slice(prefix.length) : null
}

function getCatalogSection(key) {
  const prefix = 'catalog-section:'
  return typeof key === 'string' && key.startsWith(prefix) ? key.slice(prefix.length) : null
}

function getCatalogRecords(payload, section) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return []
  if (section === 'products') return payload.editableCatalogProducts
  if (section === 'categories') return payload.editableCatalogCategories
  return null
}

function projectCatalogRecord(record, fields) {
  if (!record || typeof record !== 'object' || Array.isArray(record)) return {}
  return Object.fromEntries(fields.filter((field) => field in record).map((field) => [field, record[field]]))
}

export function getCmsZonePayload(payload, key) {
  const catalogSection = getCatalogSection(key)
  const catalogFields = catalogSectionFields[catalogSection]
  if (catalogFields) {
    const records = getCatalogRecords(payload, catalogSection)
    return Array.isArray(records) ? records.map((record) => projectCatalogRecord(record, catalogFields)) : []
  }
  const productSection = getProductSection(key)
  const fields = productSectionFields[productSection]
  if (fields && payload && typeof payload === 'object' && !Array.isArray(payload)) {
    return Object.fromEntries(
      Object.entries(payload).map(([category, config]) => [
        category,
        config && typeof config === 'object' && !Array.isArray(config)
          ? Object.fromEntries(fields.filter((field) => field in config).map((field) => [field, config[field]]))
          : {},
      ]),
    )
  }
  if (!key || !payload || typeof payload !== 'object' || !(key in payload)) return payload
  return payload[key]
}

export function mergeCmsZonePayload(payload, key, value) {
  const catalogSection = getCatalogSection(key)
  const catalogFields = catalogSectionFields[catalogSection]
  const catalogRecords = getCatalogRecords(payload, catalogSection)
  if (catalogFields && Array.isArray(catalogRecords) && Array.isArray(value)) {
    const updatedRecords = catalogRecords.map((record, index) => {
      const updates = value[index]
      if (!updates || typeof updates !== 'object' || Array.isArray(updates)) return record
      return {
        ...record,
        ...Object.fromEntries(catalogFields.filter((field) => field in updates && field in record).map((field) => [field, updates[field]])),
      }
    })
    return catalogSection === 'products'
      ? { ...payload, editableCatalogProducts: updatedRecords }
      : { ...payload, editableCatalogCategories: updatedRecords }
  }
  const productSection = getProductSection(key)
  const fields = productSectionFields[productSection]
  if (fields && payload && typeof payload === 'object' && !Array.isArray(payload) && value && typeof value === 'object' && !Array.isArray(value)) {
    return Object.fromEntries(
      Object.entries(payload).map(([category, config]) => {
        const projected = value[category]
        if (!config || typeof config !== 'object' || Array.isArray(config) || !projected || typeof projected !== 'object' || Array.isArray(projected)) {
          return [category, config]
        }
        const updates = Object.fromEntries(fields.filter((field) => field in projected && field in config).map((field) => [field, projected[field]]))
        return [category, { ...config, ...updates }]
      }),
    )
  }
  if (!key || !payload || typeof payload !== 'object' || Array.isArray(payload)) return value
  return { ...payload, [key]: value }
}
