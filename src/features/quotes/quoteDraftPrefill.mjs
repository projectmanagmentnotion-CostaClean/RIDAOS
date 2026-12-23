const quoteServices = new Set([
  'textil', 'papeleria', 'materiales', 'rotulacion', 'neones', 'carteleria',
  'diseno-grafico', 'wrapping', 'ppf', 'rotulacion-comercial', 'escaparates', 'otro',
])

export function getLocalQuoteDraftPrefill(hash, drafts) {
  const query = String(hash).includes('?') ? String(hash).slice(String(hash).indexOf('?') + 1) : ''
  const params = new URLSearchParams(query)
  const draftId = params.get('draft')
  if (!draftId || draftId.length > 128 || !Array.isArray(drafts)) return null

  const draft = drafts.find((candidate) => candidate && candidate.id === draftId)
  if (!draft || !quoteServices.has(draft.serviceKey)) return null
  if (typeof draft.productName !== 'string' || !Array.isArray(draft.selectedOptions)) return null

  const selectedOptions = draft.selectedOptions
    .filter((value) => typeof value === 'string' && value.length <= 160)
    .slice(0, 24)

  return {
    service: draft.serviceKey,
    details: [draft.productName.slice(0, 160), ...selectedOptions].join(' · '),
  }
}
