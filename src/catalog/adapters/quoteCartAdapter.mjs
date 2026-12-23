const SERVICE_BY_CATEGORY = Object.freeze({
  textil: 'textil',
  papeleria: 'papeleria',
  materiales: 'materiales',
  rotulacion: 'rotulacion',
  neones: 'neones',
  carteleria: 'carteleria',
  accesorios: 'otro',
})

function displayValue(field, value) {
  if (['select', 'variant', 'size'].includes(field.type)) {
    return field.options.find((option) => option.value === value)?.label ?? null
  }
  if (!['quantity', 'meters', 'area'].includes(field.type)) return null

  const numericValue = Number(String(value).replace(',', '.'))
  if (!Number.isFinite(numericValue) || numericValue <= 0) return null
  const normalizedValue = String(numericValue)

  if (field.type === 'quantity') return Number.isInteger(numericValue) ? `${normalizedValue} uds` : null
  if (field.type === 'meters') return `${normalizedValue} m`
  return `${normalizedValue} m²`
}

export function buildQuotePrefill(entry, config) {
  const selectedOptions = entry.configuratorFields
    .filter((field) => ['select', 'variant', 'size', 'quantity', 'meters', 'area'].includes(field.type)
      && !['product', 'notes'].includes(field.key))
    .flatMap((field) => {
      const rawValue = String(config[field.key] ?? '').trim()
      if (!rawValue) return []
      const value = displayValue(field, rawValue)
      return value ? [`${field.label}: ${value}`] : []
    })

  return {
    productName: entry.name,
    serviceKey: SERVICE_BY_CATEGORY[entry.category] ?? 'otro',
    selectedOptions,
  }
}

export function createQuoteCartDraft(entry, config, { id, addedAt } = {}) {
  const generatedId = globalThis.crypto?.randomUUID?.() ?? `quote-${Date.now()}-${Math.random().toString(16).slice(2)}`

  return {
    ...buildQuotePrefill(entry, config),
    id: id ?? generatedId,
    productHref: entry.route,
    addedAt: addedAt ?? new Date().toISOString(),
  }
}
