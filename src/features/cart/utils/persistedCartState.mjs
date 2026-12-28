import { restoreCatalogConfiguration } from './catalogCartConfiguration.mjs'

const productTypes = new Set(['dtf', 'textile', 'paper', 'material', 'accessory'])
const shippingMethods = new Set(['pickup', 'standard', 'express'])

function finiteNonNegative(value, fallback = 0) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback
}

function sanitizeCartItem(item, entriesById) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return null
  if (typeof item.id !== 'string' || item.id.length < 1 || item.id.length > 120 || item.id.trim() !== item.id) return null

  const entry = entriesById.get(item.catalogEntryId)
  if (!entry || !productTypes.has(item.productType)) return null
  const configuration = item.configuration && typeof item.configuration === 'object' && !Array.isArray(item.configuration)
    ? item.configuration
    : {}
  const restoredOptions = restoreCatalogConfiguration(configuration.options, entry.configuratorFields)
  const fieldsByKey = new Map(entry.configuratorFields.map((field) => [field.key, field]))
  const safeOptions = Object.fromEntries(Object.entries(restoredOptions).filter(([key, value]) => {
    const field = fieldsByKey.get(key)
    if (!field) return false
    if (['quantity', 'meters', 'area', 'text'].includes(field.type)) {
      return /^(?:0|[1-9]\d{0,6})(?:\.\d{1,3})?$/.test(value)
    }
    return true
  }))
  const safeConfiguration = {
    options: safeOptions,
    notes: '',
    variant: entry.name,
    productHref: entry.route,
    adaptationRequested: configuration.adaptationRequested === true,
    ...(typeof configuration.meters === 'number' && Number.isFinite(configuration.meters) && configuration.meters > 0
      ? { meters: configuration.meters }
      : {}),
    ...(Number.isSafeInteger(configuration.quantity) && configuration.quantity > 0
      ? { quantity: configuration.quantity }
      : {}),
    ...(typeof configuration.areaM2 === 'number' && Number.isFinite(configuration.areaM2) && configuration.areaM2 > 0
      ? { areaM2: configuration.areaM2 }
      : {}),
  }

  const pricing = item.pricing && typeof item.pricing === 'object' && !Array.isArray(item.pricing) ? item.pricing : {}
  const lineQuantity = Number.isSafeInteger(item.lineQuantity) && item.lineQuantity > 0 && item.lineQuantity <= 10_000
    ? item.lineQuantity
    : 1

  return {
    id: item.id,
    lineQuantity,
    catalogEntryId: entry.id,
    productType: item.productType,
    productName: entry.name,
    configuration: safeConfiguration,
    pricing: {
      unitPrice: finiteNonNegative(pricing.unitPrice),
      ...(typeof pricing.unitLabel === 'string' && pricing.unitLabel.length <= 40 ? { unitLabel: pricing.unitLabel } : {}),
      subtotal: finiteNonNegative(pricing.subtotal),
      extras: finiteNonNegative(pricing.extras),
      total: finiteNonNegative(pricing.total),
      ...(typeof pricing.quoteRequired === 'boolean' ? { quoteRequired: pricing.quoteRequired } : {}),
      ...(typeof pricing.vatIncluded === 'boolean' ? { vatIncluded: pricing.vatIncluded } : {}),
    },
    artwork: {
      id: `upload-${item.id}`,
      itemId: item.id,
      fileName: 'Sin archivo adjunto',
      fileType: '',
      fileSize: 0,
      formatLabel: 'Por confirmar',
      status: 'pending_review',
      uploadedAt: '',
    },
  }
}

/** Persist only bounded product choices and non-sensitive price estimates; never retain artwork metadata or free text. */
export function sanitizePersistedCartState(state, catalogEntries = []) {
  if (!state || typeof state !== 'object' || Array.isArray(state)) return { items: [], couponCode: '', shippingMethod: 'pickup' }
  const entriesById = new Map(catalogEntries.map((entry) => [entry.id, entry]))
  const items = Array.isArray(state.items)
    ? state.items.map((item) => sanitizeCartItem(item, entriesById)).filter(Boolean)
    : []

  return {
    items,
    couponCode: typeof state.couponCode === 'string' && state.couponCode.length <= 80 ? state.couponCode : '',
    shippingMethod: shippingMethods.has(state.shippingMethod) ? state.shippingMethod : 'pickup',
  }
}
