import { calculateCommerceCartPricing } from './commerceCartPricing.mjs'
import { dtiCorsHeaders } from './dtiCommerce.mjs'

const MAX_BODY_BYTES = 16 * 1024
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

async function readBoundedJsonBody(request) {
  if (!request.body) throw new SyntaxError('Request body is empty')
  const reader = request.body.getReader()
  const chunks = []
  let totalBytes = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      totalBytes += value.byteLength
      if (totalBytes > MAX_BODY_BYTES) {
        await reader.cancel()
        return { tooLarge: true }
      }
      chunks.push(value)
    }
  } finally {
    reader.releaseLock()
  }

  const bytes = new Uint8Array(totalBytes)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.byteLength
  }
  return { body: new TextDecoder().decode(bytes) }
}

/** Read-only HTTP surface for server cart pricing; it never creates orders or payments. */
export function createCommerceCartPricingHandler(allowedOrigins) {
  return async function handleCommerceCartPricing(request) {
    const cors = dtiCorsHeaders(request, allowedOrigins, 'apikey, content-type', 'POST, OPTIONS')
    const origin = request.headers.get('origin') ?? ''
    if (!origin || !cors.has('access-control-allow-origin')) return reply(403, { error: 'origin_not_allowed' }, cors)
    if (request.method === 'OPTIONS') return reply(204, {}, cors)
    if (request.method !== 'POST') return reply(405, { error: 'method_not_allowed' }, cors)

    const contentLength = Number(request.headers.get('content-length') ?? '0')
    if (contentLength > MAX_BODY_BYTES) return reply(413, { error: 'request_too_large' }, cors)

    let input
    try {
      const bounded = await readBoundedJsonBody(request)
      if (bounded.tooLarge) return reply(413, { error: 'request_too_large' }, cors)
      input = JSON.parse(bounded.body)
    } catch {
      return reply(400, { error: 'invalid_request' }, cors)
    }

    try {
      return reply(200, calculateCommerceCartPricing(input), cors)
    } catch {
      return reply(400, { error: 'invalid_cart_configuration' }, cors)
    }
  }
}
