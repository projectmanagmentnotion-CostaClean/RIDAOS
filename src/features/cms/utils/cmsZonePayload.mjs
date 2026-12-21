const productSectionFields = {
  hero: ['fallbackEyebrow', 'fallbackTitle', 'fallbackDescription', 'heroStickerWords'],
  gallery: ['galleryFrames'],
  configurator: ['supportSections'],
  story: ['storyBlocks', 'processSteps'],
  recommendations: ['recommendations'],
  faq: ['faqTitle'],
  'final-cta': ['finalCta'],
}

function getProductSection(key) {
  const prefix = 'product-section:'
  return typeof key === 'string' && key.startsWith(prefix) ? key.slice(prefix.length) : null
}

export function getCmsZonePayload(payload, key) {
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
