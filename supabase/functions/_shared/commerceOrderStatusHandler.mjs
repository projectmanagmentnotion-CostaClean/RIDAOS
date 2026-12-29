import { sha256Hex, dtiCorsHeaders } from './dtiCommerce.mjs'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const TOKEN_PATTERN = /^[0-9a-f]{64}$/i
const ORDER_STATES = new Set(['awaiting_artwork', 'awaiting_review', 'awaiting_payment', 'paid', 'in_production', 'completed', 'cancelled'])
const PAYMENT_STATES = new Set(['unpaid', 'processing', 'paid', 'failed', 'refunded'])
const LINE_STATES = new Set(['awaiting_artwork', 'awaiting_review', 'awaiting_quote', 'awaiting_payment', 'paid', 'in_production', 'completed', 'cancelled'])
const PRODUCT_IDS = new Set(['dtf-metro', 'pegatina-sin-laminar'])
const jsonHeaders = Object.freeze({
  'content-type': 'application/json',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
})

function reply(status, body, corsHeaders) {
  return new Response(status === 204 ? null : JSON.stringify(body), {
    status,
    headers: { ...jsonHeaders, ...Object.fromEntries(corsHeaders) },
  })
}

function constantTimeHexEqual(left, right) {
  if (typeof left !== 'string' || typeof right !== 'string' || left.length !== right.length) return false
  let difference = 0
  for (let index = 0; index < left.length; index += 1) difference |= left.charCodeAt(index) ^ right.charCodeAt(index)
  return difference === 0
}

function cents(value) {
  return Number.isSafeInteger(value) && value >= 0 && value <= 2_147_483_647
}

function validDate(value) {
  return typeof value === 'string' && Number.isFinite(Date.parse(value))
}

const DTI_CONFIGURATION_KEYS = new Set(['meters', 'adaptationRequested'])
const STICKER_CONFIGURATION_KEYS = new Set(['quantity', 'shape', 'widthCm', 'heightCm', 'finish', 'additionalDesigns', 'adaptation', 'adaptationRequested'])

function normalizeConfiguration(productId, value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new TypeError('invalid_order_configuration')
  const allowed = productId === 'dtf-metro' ? DTI_CONFIGURATION_KEYS : STICKER_CONFIGURATION_KEYS
  if (Object.keys(value).some((key) => !allowed.has(key))) throw new TypeError('invalid_order_configuration')
  for (const entry of Object.values(value)) {
    if (!['string', 'number', 'boolean'].includes(typeof entry) || (typeof entry === 'string' && entry.length > 32)
      || (typeof entry === 'number' && !Number.isFinite(entry))) throw new TypeError('invalid_order_configuration')
  }
  if (productId === 'dtf-metro') {
    const meters = Number(value.meters)
    if (!Number.isFinite(meters) || meters < 1 || meters > 10 || Math.round(meters * 10) !== meters * 10
      || (value.adaptationRequested !== undefined && typeof value.adaptationRequested !== 'boolean')) {
      throw new TypeError('invalid_order_configuration')
    }
    return { meters: Number(meters.toFixed(1)), ...(value.adaptationRequested === undefined ? {} : { adaptationRequested: value.adaptationRequested }) }
  }
  if (!['100', '200', '300', '500', '1000', '1500', '2000'].includes(String(value.quantity))
    || !['circle', 'square', 'custom'].includes(value.shape)
    || !['matte', 'gloss'].includes(value.finish)
    || !['none', 'requested'].includes(value.adaptation ?? 'none')) throw new TypeError('invalid_order_configuration')
  const width = Number(value.widthCm)
  const height = Number(value.heightCm)
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0 || width > 8 || height > 8
    || (value.shape !== 'custom' && Math.abs(width - height) > 0.001)) throw new TypeError('invalid_order_configuration')
  return Object.fromEntries([...STICKER_CONFIGURATION_KEYS]
    .filter((key) => value[key] !== undefined)
    .map((key) => [key, value[key]]))
}

function normalizeOrder(order, lines, artworkByLine, acceptanceByVersion) {
  if (!order || !UUID_PATTERN.test(order.id) || !ORDER_STATES.has(order.status) || !PAYMENT_STATES.has(order.payment_status)
    || order.currency_code !== 'EUR' || !cents(order.total_cents, false) || !cents(order.shipping_cents)
    || !['pickup', 'standard'].includes(order.shipping_method) || !validDate(order.created_at)) {
    throw new TypeError('invalid_order_record')
  }
  if (!Array.isArray(lines)) throw new TypeError('invalid_order_lines')
  const safeLines = lines.map((line) => {
    if (!line || !UUID_PATTERN.test(line.id) || line.order_id !== order.id
      || typeof line.line_key !== 'string' || line.line_key.length < 1 || line.line_key.length > 120
      || !PRODUCT_IDS.has(line.product_id) || !Number.isSafeInteger(line.line_quantity) || line.line_quantity < 1 || line.line_quantity > 10_000
      || !cents(line.product_total_cents, false) || !LINE_STATES.has(line.status)
      || (line.preparation_working_days !== null && (!Number.isSafeInteger(line.preparation_working_days) || line.preparation_working_days < 1))) {
      throw new TypeError('invalid_order_line_record')
    }
    const artwork = [...(artworkByLine.get(line.id) ?? [])]
      .sort((left, right) => right.version_number - left.version_number).slice(0, 10).reverse()
    return {
      lineKey: line.line_key,
      productId: line.product_id,
      configuration: normalizeConfiguration(line.product_id, line.configuration_snapshot),
      quantity: line.line_quantity,
      totalCents: line.product_total_cents,
      preparationWorkingDays: line.preparation_working_days,
      status: line.status,
      artworkVersions: artwork.map((version) => ({
        versionId: version.id,
        version: version.version_number,
        format: version.format,
        validation: version.validation_status,
        uploadedAt: version.uploaded_at,
        acceptedAt: acceptanceByVersion.get(version.id) ?? null,
      })),
    }
  })
  if (safeLines.length < 1 || safeLines.length > 20 || safeLines.reduce((sum, line) => sum + line.totalCents, 0) + order.shipping_cents !== order.total_cents) {
    throw new TypeError('invalid_order_totals')
  }
  if ((order.shipping_method === 'pickup' && order.shipping_cents !== 0)
    || (order.shipping_method === 'standard' && order.shipping_cents !== 500)) throw new TypeError('invalid_shipping_total')
  return {
    orderId: order.id,
    createdAt: order.created_at,
    status: order.status,
    paymentStatus: order.payment_status,
    currency: order.currency_code,
    totalCents: order.total_cents,
    shippingMethod: order.shipping_method,
    shippingCents: order.shipping_cents,
    lines: safeLines,
  }
}

export function createCommerceOrderStatusHandler({
  allowedOrigins,
  getAuthenticatedUser,
  getOrder,
  getOrdersByOwner,
  getLinesForOrders,
  getArtworkVersionsForLines,
  getArtworkAcceptancesForVersions = async () => [],
  hash = sha256Hex,
}) {
  const dependencies = { getAuthenticatedUser, getOrder, getOrdersByOwner, getLinesForOrders, getArtworkVersionsForLines, getArtworkAcceptancesForVersions }
  if (Object.values(dependencies).some((value) => typeof value !== 'function')) throw new TypeError('Commerce order status dependencies are unavailable')

  return async function handleCommerceOrderStatus(request) {
    const cors = dtiCorsHeaders(request, allowedOrigins, 'authorization, apikey, x-commerce-order-token', 'GET, OPTIONS')
    const origin = request.headers.get('origin') ?? ''
    if (!origin || !cors.has('access-control-allow-origin')) return reply(403, { error: 'origin_not_allowed' }, cors)
    if (request.method === 'OPTIONS') return reply(204, {}, cors)
    if (request.method !== 'GET') return reply(405, { error: 'method_not_allowed' }, cors)

    let url
    try { url = new URL(request.url) } catch { return reply(400, { error: 'invalid_request' }, cors) }
    const queryKeys = [...url.searchParams.keys()]
    if (queryKeys.some((key) => key !== 'orderId') || url.searchParams.getAll('orderId').length > 1) {
      return reply(400, { error: 'invalid_request' }, cors)
    }
    const requestedOrderId = url.searchParams.get('orderId')
    if (requestedOrderId && !UUID_PATTERN.test(requestedOrderId)) return reply(400, { error: 'invalid_request' }, cors)

    let ownerId = null
    try { ownerId = await getAuthenticatedUser(request) } catch { return reply(401, { error: 'invalid_authentication' }, cors) }
    const guestToken = request.headers.get('x-commerce-order-token')
    if (ownerId && guestToken) return reply(400, { error: 'invalid_order_access' }, cors)
    if (!ownerId && (!requestedOrderId || !TOKEN_PATTERN.test(guestToken ?? ''))) return reply(401, { error: 'order_access_required' }, cors)

    try {
      let orders
      if (requestedOrderId) {
        const order = await getOrder(requestedOrderId)
        if (!order) return reply(404, { error: 'order_not_found' }, cors)
        let allowed = Boolean(ownerId && order.owner_id === ownerId)
        if (!ownerId && order.owner_id === null && typeof order.guest_token_hash === 'string') {
          allowed = constantTimeHexEqual(await hash(guestToken.toLowerCase()), order.guest_token_hash.toLowerCase())
        }
        if (!allowed) return reply(404, { error: 'order_not_found' }, cors)
        orders = [order]
      } else {
        orders = await getOrdersByOwner(ownerId, 20)
        if (!Array.isArray(orders) || orders.length > 20 || orders.some((order) => order.owner_id !== ownerId)
          || new Set(orders.map((order) => order.id)).size !== orders.length) throw new TypeError('invalid_order_records')
      }

      const orderIds = orders.map((order) => order.id)
      if (orderIds.some((id) => !UUID_PATTERN.test(id))) throw new TypeError('invalid_order_records')
      const lines = orderIds.length ? await getLinesForOrders(orderIds) : []
      if (!Array.isArray(lines) || lines.some((line) => !orderIds.includes(line.order_id))) throw new TypeError('invalid_order_lines')
      if (requestedOrderId && lines.length > 20) throw new TypeError('too_many_order_lines')
      const lineIds = lines.map((line) => line.id)
      const versions = requestedOrderId && lineIds.length ? await getArtworkVersionsForLines(lineIds, 10) : []
      if (!Array.isArray(versions) || versions.some((version) => !lineIds.includes(version.order_line_id)
        || !UUID_PATTERN.test(version.id ?? '')
        || !Number.isSafeInteger(version.version_number) || version.version_number < 1
        || !['PNG', 'PDF', 'AI', 'PSD', 'SVG', 'CDR'].includes(version.format)
        || !['passed', 'manual_review'].includes(version.validation_status) || !validDate(version.uploaded_at))) {
        throw new TypeError('invalid_artwork_versions')
      }
      const versionIds = versions.map((version) => version.id)
      const acceptances = versionIds.length ? await getArtworkAcceptancesForVersions(versionIds) : []
      if (!Array.isArray(acceptances) || acceptances.some((acceptance) => !versionIds.includes(acceptance.artwork_version_id)
        || !validDate(acceptance.accepted_at)) || new Set(acceptances.map((acceptance) => acceptance.artwork_version_id)).size !== acceptances.length) {
        throw new TypeError('invalid_artwork_acceptances')
      }
      const acceptanceByVersion = new Map(acceptances.map((acceptance) => [acceptance.artwork_version_id, acceptance.accepted_at]))
      const artworkByLine = new Map()
      for (const version of versions) {
        const list = artworkByLine.get(version.order_line_id) ?? []
        list.push(version)
        artworkByLine.set(version.order_line_id, list)
      }
      const linesByOrder = new Map()
      for (const line of lines) {
        const list = linesByOrder.get(line.order_id) ?? []
        list.push(line)
        linesByOrder.set(line.order_id, list)
      }
      const safeOrders = orders.map((order) => normalizeOrder(order, linesByOrder.get(order.id) ?? [], artworkByLine, acceptanceByVersion))
      return requestedOrderId
        ? reply(200, { order: safeOrders[0] }, cors)
        : reply(200, { orders: safeOrders }, cors)
    } catch {
      return reply(503, { error: 'order_status_unavailable' }, cors)
    }
  }
}
