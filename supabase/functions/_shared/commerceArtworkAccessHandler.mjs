import { sha256Hex, dtiCorsHeaders } from './dtiCommerce.mjs'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const TOKEN_PATTERN = /^[0-9a-f]{64}$/i
const STORAGE_PATH_PATTERN = /^commerce\/[0-9a-f-]{36}\/[0-9a-f-]{36}\/[0-9a-f-]{36}\/[0-9a-f]{64}$/i
const SIGNED_URL_TTL_SECONDS = 45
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

/** Issues a short-lived URL only after the account or guest credential owns the order and version. */
export function createCommerceArtworkAccessHandler({
  allowedOrigins,
  accessEnabled = false,
  guestTokenSecret,
  getAuthenticatedUser,
  getOrder,
  getArtworkVersion,
  getLine,
  createSignedUrl,
  hash = sha256Hex,
}) {
  const dependencies = { getAuthenticatedUser, getOrder, getArtworkVersion, getLine, createSignedUrl }
  if (Object.values(dependencies).some((value) => typeof value !== 'function')) throw new TypeError('Commerce artwork access dependencies are unavailable')

  return async function handleCommerceArtworkAccess(request) {
    const cors = dtiCorsHeaders(request, allowedOrigins,
      'authorization, apikey, x-commerce-order-token', 'GET, OPTIONS')
    const origin = request.headers.get('origin') ?? ''
    if (!origin || !cors.has('access-control-allow-origin')) return reply(403, { error: 'origin_not_allowed' }, cors)
    if (request.method === 'OPTIONS') return reply(204, {}, cors)
    if (request.method !== 'GET') return reply(405, { error: 'method_not_allowed' }, cors)
    if (accessEnabled !== true) return reply(503, { error: 'artwork_access_disabled' }, cors)

    let url
    try { url = new URL(request.url) } catch { return reply(400, { error: 'invalid_request' }, cors) }
    const keys = [...url.searchParams.keys()]
    const orderId = url.searchParams.get('orderId')
    const versionId = url.searchParams.get('versionId')
    if (keys.some((key) => key !== 'orderId' && key !== 'versionId')
      || url.searchParams.getAll('orderId').length !== 1 || url.searchParams.getAll('versionId').length !== 1
      || !UUID_PATTERN.test(orderId ?? '') || !UUID_PATTERN.test(versionId ?? '')) {
      return reply(400, { error: 'invalid_request' }, cors)
    }

    let ownerId = null
    try { ownerId = await getAuthenticatedUser(request) } catch { return reply(401, { error: 'invalid_authentication' }, cors) }
    const guestToken = request.headers.get('x-commerce-order-token')
    if (ownerId && guestToken) return reply(400, { error: 'invalid_order_access' }, cors)
    if (!ownerId && (!TOKEN_PATTERN.test(guestToken ?? '') || typeof guestTokenSecret !== 'string' || guestTokenSecret.length < 32)) {
      return reply(401, { error: 'order_access_required' }, cors)
    }

    try {
      const order = await getOrder(orderId)
      if (!order) return reply(404, { error: 'artwork_not_found' }, cors)
      let allowed = Boolean(ownerId && order.owner_id === ownerId)
      if (!ownerId && order.owner_id === null && typeof order.guest_token_hash === 'string') {
        allowed = constantTimeHexEqual(await hash(guestToken.toLowerCase()), order.guest_token_hash.toLowerCase())
      }
      if (!allowed) return reply(404, { error: 'artwork_not_found' }, cors)

      const version = await getArtworkVersion(versionId)
      if (!version || !UUID_PATTERN.test(version.order_line_id ?? '') || version.bucket_id !== 'dti-artwork'
        || typeof version.storage_path !== 'string' || !STORAGE_PATH_PATTERN.test(version.storage_path)
        || !Number.isSafeInteger(version.version_number) || version.version_number < 1
        || !['PNG', 'PDF', 'AI', 'PSD', 'SVG', 'CDR'].includes(version.format)) {
        return reply(404, { error: 'artwork_not_found' }, cors)
      }
      const line = await getLine(version.order_line_id)
      if (!line || line.order_id !== order.id) return reply(404, { error: 'artwork_not_found' }, cors)

      const pathSegments = version.storage_path.split('/')
      if (pathSegments[1] !== order.id || pathSegments[2] !== line.id) return reply(404, { error: 'artwork_not_found' }, cors)
      const signed = await createSignedUrl({
        bucketId: 'dti-artwork',
        storagePath: version.storage_path,
        expiresIn: SIGNED_URL_TTL_SECONDS,
        downloadName: `ridaos-arte-v${version.version_number}.${version.format.toLowerCase()}`,
      })
      let signedUrl
      try { signedUrl = new URL(signed?.signedUrl) } catch { throw new Error('signed_url_unavailable') }
      if (!['https:', 'http:'].includes(signedUrl.protocol) || signedUrl.username || signedUrl.password || signedUrl.hash) {
        throw new Error('signed_url_unavailable')
      }
      return reply(200, {
        signedUrl: signedUrl.href,
        expiresIn: SIGNED_URL_TTL_SECONDS,
        downloadName: `ridaos-arte-v${version.version_number}.${version.format.toLowerCase()}`,
      }, cors)
    } catch {
      return reply(503, { error: 'artwork_access_unavailable' }, cors)
    }
  }
}
