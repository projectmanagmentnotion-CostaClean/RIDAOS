import { calculateDtiOrder } from './dtiCommerce.mjs'
import { calculateStickerPricing } from './stickerLabPricing.mjs'

const productIds = new Set(['dtf-metro', 'pegatina-sin-laminar'])
const dtiConfigurationKeys = new Set(['meters', 'adaptationRequested'])
const stickerConfigurationKeys = new Set([
  'quantity', 'shape', 'widthCm', 'heightCm', 'finish', 'additionalDesigns', 'adaptation', 'adaptationRequested',
])

function requireRecord(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new TypeError(`${label} must be an object`)
  return value
}

function requireOnlyKeys(value, allowed, label) {
  if (Object.keys(value).some((key) => !allowed.has(key))) throw new TypeError(`${label} contains an unsupported field`)
}

function requireLineId(value) {
  if (typeof value !== 'string' || value.length < 1 || value.length > 120 || value.trim() !== value) {
    throw new TypeError('Cart line id is invalid')
  }
  return value
}

function priceLine(item) {
  const lineQuantity = item.lineQuantity ?? 1
  if (!Number.isSafeInteger(lineQuantity) || lineQuantity < 1 || lineQuantity > 10_000) {
    throw new RangeError('Cart line quantity is invalid')
  }
  const configuration = requireRecord(item.configuration, 'Line configuration')
  if (item.productId === 'dtf-metro') {
    requireOnlyKeys(configuration, dtiConfigurationKeys, 'DTI configuration')
    if (configuration.adaptationRequested !== undefined && typeof configuration.adaptationRequested !== 'boolean') {
      throw new TypeError('DTI adaptation flag must be boolean')
    }
    const price = calculateDtiOrder({ meters: configuration.meters, shippingMethod: 'pickup', adaptationRequested: configuration.adaptationRequested })
    return {
      lineId: item.lineId,
      productId: item.productId,
      lineQuantity,
      unitProductTotalCents: price.productTotalCents,
      productTotalCents: price.productTotalCents * lineQuantity,
      vatIncluded: true,
      quoteRequired: price.adaptationRequested,
      finalTotalKnown: !price.adaptationRequested,
      preparationWorkingDays: price.preparationWorkingDays,
      requiresManualTimeline: price.preparationWorkingDays === null,
    }
  }

  const pricing = calculateStickerPricing(configuration, item.productId)
  if (!pricing.canAddToCart && !pricing.quoteRequired) throw new TypeError(pricing.validationMessage ?? 'Sticker configuration is invalid')
  return {
    lineId: item.lineId,
    productId: item.productId,
    lineQuantity,
    unitProductTotalCents: pricing.totalCents,
    productTotalCents: pricing.totalCents * lineQuantity,
    vatIncluded: true,
    quoteRequired: pricing.quoteRequired,
    finalTotalKnown: !pricing.quoteRequired,
    preparationWorkingDays: 2,
    requiresManualTimeline: false,
  }
}

/** Price a bounded Commerce V2 cart without creating an order or authorizing payment. */
export function calculateCommerceCartPricing(input) {
  requireRecord(input, 'Cart pricing request')
  requireOnlyKeys(input, new Set(['items', 'shippingMethod']), 'Cart pricing request')
  if (!Array.isArray(input.items) || input.items.length < 1 || input.items.length > 20) {
    throw new RangeError('Cart must contain between 1 and 20 lines')
  }
  if (!['pickup', 'standard'].includes(input.shippingMethod)) throw new TypeError('Shipping method is invalid')

  const lineIds = new Set()
  const items = input.items.map((rawItem) => {
    const item = requireRecord(rawItem, 'Cart line')
    requireOnlyKeys(item, new Set(['lineId', 'lineQuantity', 'productId', 'configuration']), 'Cart line')
    const lineId = requireLineId(item.lineId)
    if (lineIds.has(lineId)) throw new TypeError('Cart line id is duplicated')
    lineIds.add(lineId)
    if (!productIds.has(item.productId)) throw new TypeError('Cart product is unsupported')
    return { ...item, lineId }
  })

  const lines = items.map(priceLine)
  const productSubtotalCents = lines.reduce((sum, line) => sum + line.productTotalCents, 0)
  if (!Number.isSafeInteger(productSubtotalCents)) throw new RangeError('Cart product subtotal is unsafe')

  const multipleLines = lines.length > 1
  const shippingQuoteRequired = multipleLines && !items.every((item) => productIds.has(item.productId))
  const shippingCents = shippingQuoteRequired ? null : input.shippingMethod === 'standard' ? 500 : 0
  const quoteRequired = shippingQuoteRequired || lines.some((line) => line.quoteRequired)
  const finalTotalKnown = !quoteRequired && lines.every((line) => line.finalTotalKnown)

  return Object.freeze({
    currency: 'EUR',
    vatIncluded: true,
    lines: Object.freeze(lines.map((line) => Object.freeze(line))),
    productSubtotalCents,
    shippingQuoteRequired,
    shippingCents,
    dispatchAfterAllLinesReady: multipleLines,
    quoteRequired,
    finalTotalKnown,
    totalCents: finalTotalKnown ? productSubtotalCents + shippingCents : null,
    paymentEligible: false,
    blockers: Object.freeze([
      ...(lines.some((line) => line.quoteRequired) ? ['professional_quote_required'] : []),
      ...(lines.some((line) => line.requiresManualTimeline) ? ['manual_preparation_timeline_required'] : []),
      ...(shippingQuoteRequired ? ['multi_line_shipping_policy_required'] : []),
      'artwork_validation_and_acceptance_required',
      'order_creation_and_payment_are_not_part_of_this_preflight',
    ]),
  })
}
