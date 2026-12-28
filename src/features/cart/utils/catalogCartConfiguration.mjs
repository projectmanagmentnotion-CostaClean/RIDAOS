const excludedKeys = new Set(['file', 'notes'])

export function captureCatalogConfiguration(config = {}) {
  return Object.fromEntries(
    Object.entries(config).filter(([key, value]) =>
      !excludedKeys.has(key)
      && /^[a-z][a-zA-Z0-9]*$/.test(key)
      && typeof value === 'string'
      && value.length <= 500),
  )
}

export function restoreCatalogConfiguration(options = {}, fields = []) {
  const fieldsByKey = new Map(fields.map((field) => [field.key, field]))
  const restored = {}

  for (const [key, value] of Object.entries(options)) {
    const field = fieldsByKey.get(key)
    if (!field || excludedKeys.has(key) || field.type === 'file' || field.type === 'textarea' || typeof value !== 'string' || value.length > 500) {
      continue
    }
    if ((field.type === 'select' || field.type === 'variant' || field.type === 'size') && !field.options.some((option) => option.value === value)) {
      continue
    }
    restored[key] = value
  }

  return restored
}
