import { calculateStickerPricing } from './stickerLabPricing.mjs'

const jsonHeaders = Object.freeze({ 'content-type': 'application/json', 'cache-control': 'no-store' })
const configurationKeys = new Set([
  'quantity', 'shape', 'widthCm', 'heightCm', 'finish', 'additionalDesigns', 'adaptation', 'adaptationRequested',
])
const reply = (status, body, origin = '') => {
  const headers = { ...jsonHeaders, 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' }
  if (origin) {
    headers['access-control-allow-origin'] = origin
    headers['access-control-allow-methods'] = 'POST, OPTIONS'
    headers['access-control-allow-headers'] = 'content-type'
    headers.vary = 'Origin'
  }
  return new Response(status === 204 ? null : JSON.stringify(body), { status, headers })
}

function hasValidConfigurationShape(configuration) {
  const isTextOrNumber = (value) => typeof value === 'string' || typeof value === 'number'
  return !Object.keys(configuration).some((key) => !configurationKeys.has(key))
    && isTextOrNumber(configuration.quantity)
    && typeof configuration.shape === 'string'
    && isTextOrNumber(configuration.widthCm)
    && isTextOrNumber(configuration.heightCm)
    && typeof configuration.finish === 'string'
    && (configuration.additionalDesigns === undefined || isTextOrNumber(configuration.additionalDesigns))
    && (configuration.adaptation === undefined || typeof configuration.adaptation === 'string')
    && (configuration.adaptationRequested === undefined || typeof configuration.adaptationRequested === 'boolean')
}

/** Read-only price validation endpoint. It never writes orders or starts payment. */
export function createStickerPricingHandler(allowedOrigin) {
  return async function handleStickerPricing(request) {
    const origin = request.headers.get('origin') ?? ''
    if (!allowedOrigin || origin !== allowedOrigin) return reply(403, { error: 'origin_not_allowed' })

    if (request.method === 'OPTIONS') return reply(204, {}, origin)
    if (request.method !== 'POST') return reply(405, { error: 'method_not_allowed' }, origin)

    const contentLength = Number(request.headers.get('content-length') ?? '0')
    if (contentLength > 8192) return reply(413, { error: 'request_too_large' }, origin)

    let body
    try {
      const rawBody = await request.text()
      if (rawBody.length > 8192) return reply(413, { error: 'request_too_large' }, origin)
      body = JSON.parse(rawBody)
    } catch {
      return reply(400, { error: 'invalid_request' }, origin)
    }

    if (!body || typeof body !== 'object' || Array.isArray(body)
      || Object.keys(body).some((key) => !['productId', 'configuration'].includes(key))
      || body.productId !== 'pegatina-sin-laminar'
      || !body.configuration || typeof body.configuration !== 'object' || Array.isArray(body.configuration)
      || !hasValidConfigurationShape(body.configuration)) {
      return reply(400, { error: 'invalid_request' }, origin)
    }

    const pricing = calculateStickerPricing(body.configuration, body.productId)
    if (!pricing.canAddToCart && !pricing.quoteRequired) {
      return reply(422, { error: 'invalid_configuration', message: pricing.validationMessage }, origin)
    }

    return reply(200, {
      productId: body.productId,
      currency: pricing.currency,
      quantity: Number(body.configuration.quantity),
      basePackCents: pricing.totalCents,
      finalTotalKnown: !pricing.quoteRequired,
      vatIncluded: pricing.vatIncluded,
      totalCents: pricing.quoteRequired ? null : pricing.totalCents,
      quoteRequired: pricing.quoteRequired,
      canAddToCart: pricing.canAddToCart,
      pricingPresentation: pricing.pricingPresentation,
      unitPrice: pricing.unitPrice,
      unitLabel: pricing.unitLabel,
      warnings: pricing.warnings,
    }, origin)
  }
}
