function normalizeEndpoint(supabaseUrl) {
  if (typeof supabaseUrl !== 'string' || !supabaseUrl.trim()) throw new TypeError('Commerce status endpoint is not configured')
  const parsed = new URL(supabaseUrl)
  const localHttp = parsed.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(parsed.hostname)
  const hostedQa = parsed.protocol === 'https:' && parsed.hostname === 'uzldkpnenmfjfwqfkhre.supabase.co'
  if ((!localHttp && !hostedQa) || parsed.username || parsed.password || parsed.search || parsed.hash || !['', '/'].includes(parsed.pathname)) {
    throw new TypeError('Commerce status may target only the dedicated QA project or local Supabase')
  }
  return `${parsed.origin}/functions/v1/commerce-order-status`
}

function isPrivilegedKey(value) {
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

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const ORDER_STATES = new Set(['awaiting_artwork', 'awaiting_review', 'awaiting_payment', 'paid', 'in_production', 'completed', 'cancelled'])
const PAYMENT_STATES = new Set(['unpaid', 'processing', 'paid', 'failed', 'refunded'])
const LINE_STATES = new Set(['awaiting_artwork', 'awaiting_review', 'awaiting_quote', 'awaiting_payment', 'paid', 'in_production', 'completed', 'cancelled'])
const PRODUCT_IDS = new Set(['dtf-metro', 'pegatina-sin-laminar'])

function isCents(value, allowZero = true) {
  return Number.isSafeInteger(value) && value >= (allowZero ? 0 : 1) && value <= 2_147_483_647
}

function validateConfiguration(productId, value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('El servidor devolvió una configuración no válida.')
  const keys = Object.keys(value).sort()
  if (productId === 'dtf-metro') {
    if (keys.some((key) => !['adaptationRequested', 'meters'].includes(key))
      || typeof value.meters !== 'number' || !Number.isFinite(value.meters) || value.meters < 1 || value.meters > 10
      || Math.round(value.meters * 10) !== value.meters * 10
      || (value.adaptationRequested !== undefined && typeof value.adaptationRequested !== 'boolean')) {
      throw new Error('El servidor devolvió una configuración DTI no válida.')
    }
    return { meters: value.meters, ...(value.adaptationRequested === undefined ? {} : { adaptationRequested: value.adaptationRequested }) }
  }
  const allowed = new Set(['quantity', 'shape', 'widthCm', 'heightCm', 'finish', 'additionalDesigns', 'adaptation', 'adaptationRequested'])
  if (keys.some((key) => !allowed.has(key)) || !['100', '200', '300', '500', '1000', '1500', '2000'].includes(String(value.quantity))
    || !['circle', 'square', 'custom'].includes(value.shape) || !['matte', 'gloss'].includes(value.finish)) {
    throw new Error('El servidor devolvió una configuración Sticker Lab no válida.')
  }
  const width = Number(value.widthCm)
  const height = Number(value.heightCm)
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0 || width > 8 || height > 8
    || (value.shape !== 'custom' && Math.abs(width - height) > 0.001)
    || (value.additionalDesigns !== undefined && (!Number.isSafeInteger(Number(value.additionalDesigns)) || Number(value.additionalDesigns) < 0 || Number(value.additionalDesigns) > 100))
    || (value.adaptation !== undefined && !['none', 'requested'].includes(value.adaptation))
    || (value.adaptationRequested !== undefined && typeof value.adaptationRequested !== 'boolean')) {
    throw new Error('El servidor devolvió una configuración Sticker Lab no válida.')
  }
  return Object.fromEntries(keys.map((key) => [key, value[key]]))
}

function validateOrder(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)
    || !UUID_PATTERN.test(value.orderId) || !ORDER_STATES.has(value.status) || !PAYMENT_STATES.has(value.paymentStatus)
    || value.currency !== 'EUR' || !isCents(value.totalCents, false) || !isCents(value.shippingCents)
    || !['pickup', 'standard'].includes(value.shippingMethod) || typeof value.createdAt !== 'string' || !Number.isFinite(Date.parse(value.createdAt))
    || !Array.isArray(value.lines) || value.lines.length < 1 || value.lines.length > 20) {
    throw new Error('El servidor devolvió un estado de pedido no válido.')
  }
  if (Object.keys(value).sort().join(',') !== 'createdAt,currency,lines,orderId,paymentStatus,shippingCents,shippingMethod,status,totalCents') {
    throw new Error('El servidor devolvió campos de pedido no válidos.')
  }
  for (const line of value.lines) {
    if (!line || typeof line !== 'object' || typeof line.lineKey !== 'string' || line.lineKey.length < 1 || line.lineKey.length > 120
      || !PRODUCT_IDS.has(line.productId) || !Number.isSafeInteger(line.quantity) || line.quantity < 1
      || !isCents(line.totalCents, false) || !LINE_STATES.has(line.status)
      || (line.preparationWorkingDays !== null && (!Number.isSafeInteger(line.preparationWorkingDays) || line.preparationWorkingDays < 1))
      || !Array.isArray(line.artworkVersions) || line.artworkVersions.length > 10
      || line.artworkVersions.some((version) => !UUID_PATTERN.test(version.versionId ?? '') || !Number.isSafeInteger(version.version) || version.version < 1
        || !['PNG', 'PDF', 'AI', 'PSD', 'SVG', 'CDR'].includes(version.format)
        || !['passed', 'manual_review'].includes(version.validation) || typeof version.uploadedAt !== 'string' || !Number.isFinite(Date.parse(version.uploadedAt))
        || (version.acceptedAt !== null && (typeof version.acceptedAt !== 'string' || !Number.isFinite(Date.parse(version.acceptedAt)))))) {
      throw new Error('El servidor devolvió un estado de línea no válido.')
    }
    if (Object.keys(line).sort().join(',') !== 'artworkVersions,configuration,lineKey,preparationWorkingDays,productId,quantity,status,totalCents') {
      throw new Error('El servidor devolvió campos de línea no válidos.')
    }
    line.configuration = validateConfiguration(line.productId, line.configuration)
    for (const version of line.artworkVersions) {
      if (Object.keys(version).sort().join(',') !== 'acceptedAt,format,uploadedAt,validation,version,versionId') {
        throw new Error('El servidor devolvió campos de archivo no válidos.')
      }
    }
  }
  if ((value.shippingMethod === 'pickup' && value.shippingCents !== 0)
    || (value.shippingMethod === 'standard' && value.shippingCents !== 500)
    || value.lines.reduce((sum, line) => sum + line.totalCents, 0) + value.shippingCents !== value.totalCents) {
    throw new Error('El servidor devolvió un total de pedido no válido.')
  }
  return value
}

const safeErrors = new Map([
  ['order_access_required', 'Inicia sesión o usa el acceso seguro de este pedido.'],
  ['order_not_found', 'No se encontró el pedido o no tienes acceso a él.'],
  ['invalid_authentication', 'La sesión ya no es válida. Vuelve a iniciar sesión.'],
])

export function createCommerceOrderStatusClient({ supabaseUrl, anonKey, fetchImpl = globalThis.fetch }) {
  const endpoint = normalizeEndpoint(supabaseUrl)
  if (typeof anonKey !== 'string' || !anonKey.trim() || isPrivilegedKey(anonKey.trim())) {
    throw new TypeError('Commerce status requires a public, non-privileged API key')
  }
  if (typeof fetchImpl !== 'function') throw new TypeError('Commerce status fetch is unavailable')
  const publicKey = anonKey.trim()

  async function request({ orderId, guestAccessToken, authorization } = {}) {
    const isGuest = !authorization
    if (authorization && (typeof authorization !== 'string' || !/^Bearer [^\r\n]{16,8192}$/.test(authorization) || guestAccessToken)) {
      throw new TypeError('La sesión de cuenta no es válida para consultar el pedido.')
    }
    if (isGuest && (!UUID_PATTERN.test(orderId ?? '') || typeof guestAccessToken !== 'string' || !/^[0-9a-f]{64}$/i.test(guestAccessToken))) {
      throw new TypeError('Falta el acceso seguro al pedido invitado.')
    }
    if (orderId !== undefined && !UUID_PATTERN.test(orderId)) throw new TypeError('El identificador del pedido no es válido.')
    const url = new URL(endpoint)
    if (orderId) url.searchParams.set('orderId', orderId)
    const headers = { apikey: publicKey }
    if (isGuest) headers['x-commerce-order-token'] = guestAccessToken
    else headers.authorization = authorization
    let response
    try {
      response = await fetchImpl(url, { method: 'GET', headers, cache: 'no-store', credentials: 'omit' })
    } catch {
      throw new Error('No se pudo consultar el pedido. Inténtalo más tarde.')
    }
    let payload
    try { payload = await response.json() } catch { throw new Error('El servidor devolvió una respuesta de pedido no válida.') }
    if (!response.ok) {
      const code = payload && typeof payload === 'object' ? payload.error : null
      throw new Error(safeErrors.get(code) ?? 'No se pudo consultar el pedido. Inténtalo más tarde.')
    }
    if (orderId) {
      if (!payload || Object.keys(payload).length !== 1 || !Object.hasOwn(payload, 'order')) throw new Error('El servidor devolvió una respuesta de pedido no válida.')
      return validateOrder(payload.order)
    }
    if (!payload || Object.keys(payload).length !== 1 || !Array.isArray(payload.orders) || payload.orders.length > 20) {
      throw new Error('El servidor devolvió una respuesta de pedidos no válida.')
    }
    return payload.orders.map(validateOrder)
  }

  return Object.freeze({
    listOrders: ({ authorization } = {}) => {
      if (typeof authorization !== 'string' || !/^Bearer [^\r\n]{16,8192}$/.test(authorization)) {
        throw new TypeError('Inicia sesión para consultar tus pedidos.')
      }
      return request({ authorization })
    },
    getOrder: (input) => {
      if (!input || !UUID_PATTERN.test(input.orderId ?? '')) throw new TypeError('El identificador del pedido no es válido.')
      return request(input)
    },
  })
}
