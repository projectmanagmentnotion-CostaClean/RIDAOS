import { buildCommerceCartPricingRequest } from './commerceCartPricingRequest.mjs'

function normalizeEndpoint(supabaseUrl) {
  if (typeof supabaseUrl !== 'string' || !supabaseUrl.trim()) throw new TypeError('Commerce pricing endpoint is not configured')
  const parsed = new URL(supabaseUrl)
  const localHttp = parsed.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(parsed.hostname)
  const hostedSupabase = parsed.protocol === 'https:' && parsed.hostname.endsWith('.supabase.co')
  if (!['https:', 'http:'].includes(parsed.protocol) || (parsed.protocol !== 'https:' && !localHttp)
    || (!hostedSupabase && !localHttp)
    || parsed.username || parsed.password || parsed.search || parsed.hash || !['', '/'].includes(parsed.pathname)) {
    throw new TypeError('Commerce pricing endpoint must be a secure Supabase project URL')
  }
  return `${parsed.origin}/functions/v1/commerce-cart-pricing`
}

function isPrivilegedApiKey(value) {
  if (/^(?:sb_secret_|service_role)/i.test(value)) return true
  const parts = value.split('.')
  if (parts.length !== 3) return false
  try {
    const payload = JSON.parse(atob(parts[1].replaceAll('-', '+').replaceAll('_', '/')))
    return payload?.role === 'service_role'
  } catch {
    return false
  }
}

function validatePricingResponse(value, request) {
  if (!value || typeof value !== 'object' || Array.isArray(value)
    || value.currency !== 'EUR' || value.vatIncluded !== true || value.paymentEligible !== false
    || !Array.isArray(value.lines) || value.lines.length < 1 || value.lines.length > 20 || !Array.isArray(value.blockers)
    || !Number.isSafeInteger(value.productSubtotalCents) || value.productSubtotalCents < 0
    || typeof value.shippingQuoteRequired !== 'boolean' || typeof value.quoteRequired !== 'boolean'
    || typeof value.dispatchAfterAllLinesReady !== 'boolean'
    || typeof value.finalTotalKnown !== 'boolean'
    || !(value.shippingCents === null || (Number.isSafeInteger(value.shippingCents) && value.shippingCents >= 0))
    || !(value.totalCents === null || (Number.isSafeInteger(value.totalCents) && value.totalCents >= 0))) {
    throw new Error('El servidor devolvió un cálculo de cesta no válido.')
  }

  const lineIds = new Set()
  const requestedLines = new Map(request.items.map((line) => [line.lineId, line]))
  let lineTotalCents = 0
  for (const line of value.lines) {
    if (!line || typeof line !== 'object' || Array.isArray(line)
      || typeof line.lineId !== 'string' || !line.lineId || lineIds.has(line.lineId)
      || !['dtf-metro', 'pegatina-sin-laminar'].includes(line.productId)
      || !Number.isSafeInteger(line.lineQuantity) || line.lineQuantity < 1 || line.lineQuantity > 10_000
      || !Number.isSafeInteger(line.unitProductTotalCents) || line.unitProductTotalCents < 0
      || !Number.isSafeInteger(line.productTotalCents) || line.productTotalCents < 0
      || line.productTotalCents !== line.unitProductTotalCents * line.lineQuantity
      || line.vatIncluded !== true || typeof line.quoteRequired !== 'boolean'
      || typeof line.finalTotalKnown !== 'boolean' || line.finalTotalKnown === line.quoteRequired
      || typeof line.requiresManualTimeline !== 'boolean'
      || !(line.preparationWorkingDays === null || (Number.isSafeInteger(line.preparationWorkingDays) && line.preparationWorkingDays > 0))) {
      throw new Error('El servidor devolvió un cálculo de cesta no válido.')
    }
    const requestedLine = requestedLines.get(line.lineId)
    if (!requestedLine || requestedLine.productId !== line.productId || requestedLine.lineQuantity !== line.lineQuantity) {
      throw new Error('El servidor devolvió líneas distintas a la cesta enviada.')
    }
    requestedLines.delete(line.lineId)
    lineIds.add(line.lineId)
    lineTotalCents += line.productTotalCents
  }
  const shouldRequireQuote = value.shippingQuoteRequired || value.lines.some((line) => line.quoteRequired)
  const shouldKnowTotal = !shouldRequireQuote && value.lines.every((line) => line.finalTotalKnown)
  const expectedTotalCents = value.productSubtotalCents + value.shippingCents
  const expectedShippingCents = request.shippingMethod === 'standard' ? 500 : 0
  if (!Number.isSafeInteger(lineTotalCents) || lineTotalCents !== value.productSubtotalCents
    || requestedLines.size > 0 || value.quoteRequired !== shouldRequireQuote
    || value.finalTotalKnown !== shouldKnowTotal
    || value.shippingQuoteRequired
    || value.dispatchAfterAllLinesReady !== (request.items.length > 1)
    || value.shippingCents !== expectedShippingCents
    || (value.shippingQuoteRequired !== (value.shippingCents === null))
    || (value.finalTotalKnown
      ? value.shippingCents === null || !Number.isSafeInteger(expectedTotalCents) || value.totalCents !== expectedTotalCents
      : value.totalCents !== null)
    || value.blockers.some((blocker) => typeof blocker !== 'string')) {
    throw new Error('El servidor devolvió un cálculo de cesta no válido.')
  }
  return value
}

/** Create a read-only Commerce pricing client. No customer data or file metadata is sent. */
export function createCommerceCartPricingClient({ supabaseUrl, anonKey, fetchImpl = globalThis.fetch }) {
  const endpoint = normalizeEndpoint(supabaseUrl)
  if (typeof anonKey !== 'string' || !anonKey.trim() || isPrivilegedApiKey(anonKey)) {
    throw new TypeError('Commerce pricing requires a public, non-privileged API key')
  }
  if (typeof fetchImpl !== 'function') throw new TypeError('Commerce pricing fetch is unavailable')

  return Object.freeze({
    async priceCart(items, shippingMethod) {
      const request = buildCommerceCartPricingRequest(items, shippingMethod)
      let response
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 10_000)
      try {
        response = await fetchImpl(endpoint, {
          method: 'POST',
          headers: { apikey: anonKey, 'content-type': 'application/json' },
          body: JSON.stringify(request),
          cache: 'no-store',
          credentials: 'omit',
          signal: controller.signal,
        })
      } catch {
        throw new Error('No se pudo validar el precio de la cesta en el servidor.')
      } finally {
        clearTimeout(timeout)
      }
      if (!response.ok) throw new Error('No se pudo validar el precio de la cesta en el servidor.')
      let payload
      try {
        payload = await response.json()
      } catch {
        throw new Error('El servidor devolvió una respuesta de precio no válida.')
      }
      return validatePricingResponse(payload, request)
    },
  })
}
