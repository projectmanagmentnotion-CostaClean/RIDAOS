const LOCAL_QUOTE_DRAFT_KEY = 'ridaos:quote-draft:v1'

function normalizeDraft(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const fields = ['service', 'details', 'width', 'height', 'fileName']
  if (fields.some((field) => typeof value[field] !== 'string')) return null
  if (value.service.length > 120 || value.details.length > 4000 || value.width.length > 120 || value.height.length > 120 || value.fileName.length > 255) return null
  return Object.freeze({
    service: value.service,
    details: value.details,
    width: value.width,
    height: value.height,
    fileName: value.fileName,
    savedAt: typeof value.savedAt === 'string' ? value.savedAt : new Date(0).toISOString(),
  })
}

export function readLocalQuoteDraft(storage) {
  let target
  let raw
  try {
    target = storage ?? globalThis.localStorage
    raw = target?.getItem(LOCAL_QUOTE_DRAFT_KEY)
    if (!raw) return null
  } catch {
    return null
  }
  let parsed
  try {
    parsed = normalizeDraft(JSON.parse(raw))
  } catch {
    parsed = null
  }
  if (!parsed) {
    try { target?.removeItem(LOCAL_QUOTE_DRAFT_KEY) } catch { /* ignore unavailable browser storage */ }
  }
  return parsed
}

export function saveLocalQuoteDraft(draft, storage) {
  const normalized = normalizeDraft({ ...draft, savedAt: new Date().toISOString() })
  if (!normalized || !normalized.service.trim() || !normalized.details.trim()) {
    throw new Error('El borrador no tiene un servicio y una descripción válidos.')
  }
  try {
    const target = storage ?? globalThis.localStorage
    if (!target) throw new Error('storage_unavailable')
    target.setItem(LOCAL_QUOTE_DRAFT_KEY, JSON.stringify(normalized))
  } catch {
    throw new Error('No se pudo guardar el borrador en este navegador. Comprueba el espacio disponible y vuelve a intentarlo.')
  }
  return normalized
}

export function clearLocalQuoteDraft(storage) {
  try {
    const target = storage ?? globalThis.localStorage
    target?.removeItem(LOCAL_QUOTE_DRAFT_KEY)
    return true
  } catch {
    return false
  }
}

/** Local browser storage only. Owner-authorized delivery adapters can replace this later. */
export const localQuoteSubmissionAdapter = Object.freeze({
  async submit(draft) {
    saveLocalQuoteDraft(draft)
    return Object.freeze({ status: 'local-only' })
  },
})
