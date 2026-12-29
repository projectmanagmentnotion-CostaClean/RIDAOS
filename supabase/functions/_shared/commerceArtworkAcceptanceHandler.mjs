import { sha256Hex, dtiCorsHeaders } from './dtiCommerce.mjs'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const TOKEN_PATTERN = /^[0-9a-f]{64}$/i
const STATEMENT_VERSION = 'reference-approval-v1'
const MAX_BODY_BYTES = 1024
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

async function readJsonBody(request) {
  const declaredLength = request.headers.get('content-length')
  if (declaredLength !== null && (!/^\d+$/.test(declaredLength) || Number(declaredLength) > MAX_BODY_BYTES)) throw new RangeError('request_too_large')
  if (!request.body) throw new TypeError('invalid_request')
  const reader = request.body.getReader()
  const chunks = []
  let size = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > MAX_BODY_BYTES) {
        await reader.cancel()
        throw new RangeError('request_too_large')
      }
      chunks.push(value)
    }
  } finally {
    reader.releaseLock()
  }
  const bytes = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.byteLength
  }
  try { return JSON.parse(new TextDecoder().decode(bytes)) } catch { throw new TypeError('invalid_request') }
}

/** Records only a customer's confirmation of the exact submitted file version. */
export function createCommerceArtworkAcceptanceHandler({
  allowedOrigins,
  acceptanceEnabled = false,
  guestTokenSecret,
  getAuthenticatedUser,
  getOrder,
  getArtworkVersion,
  getLine,
  getAcceptanceByVersion,
  getAcceptanceByIdempotencyKey,
  createAcceptance,
  hash = sha256Hex,
}) {
  const dependencies = { getAuthenticatedUser, getOrder, getArtworkVersion, getLine, getAcceptanceByVersion, getAcceptanceByIdempotencyKey, createAcceptance }
  if (Object.values(dependencies).some((value) => typeof value !== 'function')) throw new TypeError('Commerce artwork acceptance dependencies are unavailable')

  return async function handleCommerceArtworkAcceptance(request) {
    const cors = dtiCorsHeaders(request, allowedOrigins,
      'authorization, apikey, content-type, idempotency-key, x-commerce-order-token', 'POST, OPTIONS')
    const origin = request.headers.get('origin') ?? ''
    if (!origin || !cors.has('access-control-allow-origin')) return reply(403, { error: 'origin_not_allowed' }, cors)
    if (request.method === 'OPTIONS') return reply(204, {}, cors)
    if (request.method !== 'POST') return reply(405, { error: 'method_not_allowed' }, cors)
    if (acceptanceEnabled !== true) return reply(503, { error: 'artwork_acceptance_disabled' }, cors)

    const idempotencyKey = request.headers.get('idempotency-key')?.toLowerCase() ?? ''
    if (!UUID_PATTERN.test(idempotencyKey)) return reply(400, { error: 'invalid_idempotency_key' }, cors)
    let ownerId = null
    try { ownerId = await getAuthenticatedUser(request) } catch { return reply(401, { error: 'invalid_authentication' }, cors) }
    const guestToken = request.headers.get('x-commerce-order-token')
    if (ownerId && guestToken) return reply(400, { error: 'invalid_order_access' }, cors)
    if (!ownerId && (!TOKEN_PATTERN.test(guestToken ?? '') || typeof guestTokenSecret !== 'string' || guestTokenSecret.length < 32)) {
      return reply(401, { error: 'order_access_required' }, cors)
    }

    try {
      const input = await readJsonBody(request)
      if (!input || Array.isArray(input) || Object.keys(input).sort().join(',') !== 'acceptanceStatementVersion,orderId,versionId'
        || !UUID_PATTERN.test(input.orderId ?? '') || !UUID_PATTERN.test(input.versionId ?? '')
        || input.acceptanceStatementVersion !== STATEMENT_VERSION) return reply(400, { error: 'invalid_acceptance' }, cors)

      const order = await getOrder(input.orderId)
      if (!order) return reply(404, { error: 'artwork_not_found' }, cors)
      let allowed = Boolean(ownerId && order.owner_id === ownerId)
      if (!ownerId && order.owner_id === null && typeof order.guest_token_hash === 'string') {
        allowed = constantTimeHexEqual(await hash(guestToken.toLowerCase()), order.guest_token_hash.toLowerCase())
      }
      if (!allowed) return reply(404, { error: 'artwork_not_found' }, cors)
      if (!['awaiting_artwork', 'awaiting_review', 'awaiting_payment'].includes(order.status) || order.payment_status !== 'unpaid') {
        return reply(409, { error: 'order_locked' }, cors)
      }

      const version = await getArtworkVersion(input.versionId)
      if (!version || !['passed', 'manual_review'].includes(version.validation_status)) return reply(404, { error: 'artwork_not_found' }, cors)
      const line = await getLine(version.order_line_id)
      if (!line || line.order_id !== order.id || !['awaiting_artwork', 'awaiting_review', 'awaiting_payment'].includes(line.status)) {
        return reply(404, { error: 'artwork_not_found' }, cors)
      }

      const [byVersion, byKey] = await Promise.all([
        getAcceptanceByVersion(version.id),
        getAcceptanceByIdempotencyKey(idempotencyKey),
      ])
      if (byVersion || byKey) {
        const replay = byVersion?.artwork_version_id === version.id && byVersion?.idempotency_key === idempotencyKey
        return replay
          ? reply(200, { versionId: version.id, acceptedAt: byVersion.accepted_at, idempotentReplay: true }, cors)
          : reply(409, { error: 'artwork_already_accepted' }, cors)
      }

      const accepted = await createAcceptance({
        versionId: version.id,
        idempotencyKey,
        acceptanceStatementVersion: STATEMENT_VERSION,
        acceptedBy: ownerId,
        actorKind: ownerId ? 'customer_account' : 'customer_guest',
      })
      if (!accepted || accepted.artwork_version_id !== version.id || accepted.idempotency_key !== idempotencyKey
        || typeof accepted.accepted_at !== 'string' || !Number.isFinite(Date.parse(accepted.accepted_at))) {
        throw new Error('acceptance_persistence_failed')
      }
      return reply(201, { versionId: version.id, acceptedAt: accepted.accepted_at, idempotentReplay: false }, cors)
    } catch (error) {
      if (error?.code === '23505') return reply(409, { error: 'artwork_already_accepted' }, cors)
      if (error instanceof RangeError) return reply(413, { error: 'request_too_large' }, cors)
      if (error instanceof TypeError) return reply(400, { error: error.message }, cors)
      return reply(503, { error: 'artwork_acceptance_unavailable' }, cors)
    }
  }
}
