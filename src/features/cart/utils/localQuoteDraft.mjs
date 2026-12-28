const DRAFT_KEY = 'ridaos-commerce-local-quote-draft'
const INCLUDED_FIELD_TYPES = new Set(['select', 'variant', 'size', 'quantity', 'meters', 'area'])

const clean = (value, limit) => String(value ?? '')
  .replace(/[\u0000-\u001f\u007f]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()
  .slice(0, limit)

function displayValue(field, rawValue) {
  if (['select', 'variant', 'size'].includes(field.type)) {
    return field.options?.find((option) => option.value === rawValue)?.label ?? rawValue
  }
  if (field.type === 'quantity') return `${rawValue} uds`
  if (field.type === 'meters') return `${rawValue} m`
  if (field.type === 'area') return `${rawValue} m²`
  return rawValue
}

export function createLocalQuoteDraft({ productId, productName, productHref, serviceKey, fields = [], configuration = {} } = {}) {
  const safeProductId = clean(productId, 80)
  const safeProductName = clean(productName, 100)
  const safeServiceKey = clean(serviceKey, 40)
  const safeProductHref = typeof productHref === 'string' && productHref.startsWith('#/') ? productHref.slice(0, 180) : ''
  const summary = fields
    .filter((field) => INCLUDED_FIELD_TYPES.has(field.type) && typeof configuration[field.key] === 'string')
    .map((field) => ({
      label: clean(field.label, 60),
      value: clean(displayValue(field, configuration[field.key]), 80),
    }))
    .filter((item) => item.label && item.value)
    .slice(0, 12)

  if (!safeProductId || !safeProductName || !safeServiceKey) return null

  const details = [
    `Producto configurado: ${safeProductName}`,
    ...summary.map(({ label, value }) => `${label}: ${value}`),
  ].join('\n')

  return Object.freeze({
    version: 1,
    productId: safeProductId,
    productName: safeProductName,
    productHref: safeProductHref,
    serviceKey: safeServiceKey,
    details,
  })
}

export function saveLocalQuoteDraft(storage, input) {
  const draft = createLocalQuoteDraft(input)
  if (!draft || !storage || typeof storage.setItem !== 'function') return false
  try {
    storage.setItem(DRAFT_KEY, JSON.stringify(draft))
    return true
  } catch {
    return false
  }
}

export function readLocalQuoteDraft(storage, allowedServiceKeys = []) {
  if (!storage || typeof storage.getItem !== 'function') return null
  try {
    const raw = storage.getItem(DRAFT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (
      parsed?.version !== 1
      || !clean(parsed.productId, 80)
      || !clean(parsed.productName, 100)
      || !allowedServiceKeys.includes(parsed.serviceKey)
      || typeof parsed.details !== 'string'
    ) return null
    return Object.freeze({
      productId: clean(parsed.productId, 80),
      productName: clean(parsed.productName, 100),
      productHref: typeof parsed.productHref === 'string' && parsed.productHref.startsWith('#/') ? parsed.productHref.slice(0, 180) : '',
      serviceKey: parsed.serviceKey,
      details: clean(parsed.details, 1400),
    })
  } catch {
    return null
  }
}

export function clearLocalQuoteDraft(storage) {
  if (!storage || typeof storage.removeItem !== 'function') return
  try {
    storage.removeItem(DRAFT_KEY)
  } catch {
    // The local draft still expires with the current browser session.
  }
}

export function consumeLocalQuoteDraft(storage, allowedServiceKeys = []) {
  const draft = readLocalQuoteDraft(storage, allowedServiceKeys)
  if (draft) clearLocalQuoteDraft(storage)
  return draft
}
