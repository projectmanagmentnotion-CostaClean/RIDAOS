const editorialServices = new Set([
  'wrapping', 'ppf', 'rotulacion-comercial', 'escaparates', 'lonas-carteleria', 'diseno-grafico',
])

export function createEditorialQuoteDraft({
  id,
  service,
  productName,
  productHref,
  decisionLabel,
  selection,
  choices = [],
  addedAt,
}) {
  if (!editorialServices.has(service) || typeof productName !== 'string' || typeof productHref !== 'string') return null
  const allowedSelection = typeof selection === 'string' && choices.includes(selection) ? selection : null
  const generatedId = globalThis.crypto?.randomUUID?.() ?? `quote-${Date.now()}-${Math.random().toString(16).slice(2)}`

  return {
    id: id ?? generatedId,
    productName: productName.slice(0, 160),
    serviceKey: service,
    productHref,
    selectedOptions: allowedSelection && typeof decisionLabel === 'string'
      ? [`${decisionLabel.slice(0, 100)}: ${allowedSelection.slice(0, 100)}`]
      : [],
    addedAt: addedAt ?? new Date().toISOString(),
  }
}
