import { createHmac } from 'node:crypto'
import { businessContact } from '../src/config/businessContact.mjs'
import { createDtiEmailProvider } from '../supabase/functions/_shared/dtiNotificationWorker.mjs'
import { createSupabaseQuoteRateLimitConsumer } from './quote-rate-limit.mjs'

const MAX_BODY_BYTES = 12_000
const RATE_WINDOW_MS = 15 * 60 * 1000
const RATE_LIMIT = 4
const QUOTE_SERVICES = new Set([
  'textil', 'papeleria', 'materiales', 'rotulacion', 'neones', 'carteleria', 'accesorios',
  'wrapping', 'ppf', 'rotulacion-comercial', 'escaparates', 'diseno-grafico', 'otro',
])

export function escapeQuoteHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character])
}

export function quoteEmailConfigurationReady(env, origin) {
  const origins = String(env.QUOTE_ALLOWED_ORIGINS ?? '').split(',').map((item) => item.trim()).filter(Boolean)
  return Boolean(
    env.QUOTE_EMAIL_TRANSPORT_ENABLED === 'true'
      && env.QUOTE_EMAIL_PROVIDER === 'brevo'
      && env.QUOTE_EMAIL_PROVIDER_APPROVED === 'true'
      && env.QUOTE_EMAIL_PROVIDER_DPA_APPROVED === 'true'
      && env.QUOTE_PRIVACY_APPROVED === 'true'
      && String(env.QUOTE_PRIVACY_NOTICE_VERSION ?? '').trim()
      && env.QUOTE_EMAIL_API_KEY
      && env.QUOTE_EMAIL_FROM
      && env.QUOTE_EMAIL_SENDER_VERIFIED === 'true'
      && String(env.QUOTE_RATE_LIMIT_SALT ?? '').length >= 32
      && env.QUOTE_RATE_LIMIT_STORE_APPROVED === 'true'
      && origins.includes(origin)
      && env.QUOTE_DTI_ONLY_MODE === 'false'
      && (env.QUOTE_EMAIL_SANDBOX !== 'false' || env.QUOTE_LIVE_SEND_APPROVED === 'true'),
  )
}

function sendJson(response, status, payload) {
  return response.status(status).json(payload)
}

function clientAddress(request) {
  const forwarded = request.headers?.['x-vercel-forwarded-for']
  const fromPlatform = Array.isArray(forwarded) ? forwarded[0] : forwarded
  return String(request.socket?.remoteAddress ?? fromPlatform ?? '').trim().slice(0, 100)
}

async function rateLimitAllowed(request, env, now, consumeRateLimit) {
  const address = clientAddress(request)
  if (!address) return false
  const key = createHmac('sha256', env.QUOTE_RATE_LIMIT_SALT).update(address).digest('hex')
  return Boolean(await consumeRateLimit({ key, windowMs: RATE_WINDOW_MS, limit: RATE_LIMIT, now }))
}

function validateBody(body, privacyVersion) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null
  const value = {
    service: String(body.service ?? '').trim(),
    name: String(body.name ?? '').trim(),
    email: String(body.email ?? '').trim(),
    phone: String(body.phone ?? '').trim(),
    details: String(body.details ?? '').trim(),
    width: String(body.width ?? '').trim(),
    height: String(body.height ?? '').trim(),
  }
  if (!QUOTE_SERVICES.has(value.service)) return null
  if (value.name.length < 2 || value.name.length > 100) return null
  if (value.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) return null
  if (value.phone.length > 40 || value.details.length < 4 || value.details.length > 2400) return null
  if (value.width.length > 60 || value.height.length > 60) return null
  if (body.privacyConsent !== true || body.privacyNoticeVersion !== privacyVersion) return null
  if (typeof body.website === 'string' && body.website.trim()) return { honeypot: true }
  return value
}

function renderQuoteMessage(quote) {
  const rows = [
    ['Servicio', quote.service], ['Nombre', quote.name], ['Correo de respuesta', quote.email],
    ['Teléfono', quote.phone || 'No indicado'], ['Ancho', quote.width || 'No indicado'],
    ['Alto', quote.height || 'No indicado'], ['Detalles', quote.details],
  ]
  const text = rows.map(([label, value]) => `${label}:\n${value}`).join('\n\n')
  const html = `<div lang="es">${rows.map(([label, value]) => `<p><strong>${escapeQuoteHtml(label)}</strong><br>${escapeQuoteHtml(value).replace(/\n/g, '<br>')}</p>`).join('')}</div>`
  return { subject: `Presupuesto web · ${quote.service}`, text, html }
}

export function createQuoteSubmissionHandler({
  env = process.env,
  fetchImpl = fetch,
  now = () => Date.now(),
  consumeRateLimit = createSupabaseQuoteRateLimitConsumer({ env, fetchImpl }),
  makeProvider = createDtiEmailProvider,
} = {}) {
  return async function handleQuoteSubmission(request, response) {
    response.setHeader('Cache-Control', 'no-store')
    response.setHeader('X-Content-Type-Options', 'nosniff')
    response.setHeader('Vary', 'Origin')
    const origin = String(request.headers?.origin ?? '')
    const allowedOrigins = String(env.QUOTE_ALLOWED_ORIGINS ?? '').split(',').map((item) => item.trim()).filter(Boolean)
    if (!origin || !allowedOrigins.includes(origin)) return sendJson(response, 403, { code: 'origin_not_allowed' })
    response.setHeader('Access-Control-Allow-Origin', origin)
    response.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
    response.setHeader('Access-Control-Allow-Headers', 'Content-Type, Idempotency-Key')
    if (request.method === 'OPTIONS') return response.status(204).end()
    if (request.method !== 'POST') {
      response.setHeader('Allow', 'POST, OPTIONS')
      return sendJson(response, 405, { code: 'method_not_allowed' })
    }
    if (!quoteEmailConfigurationReady(env, origin) || typeof consumeRateLimit !== 'function') {
      return sendJson(response, 503, { code: 'quote_delivery_unavailable' })
    }

    const contentType = String(request.headers?.['content-type'] ?? '').split(';')[0].trim().toLowerCase()
    const contentLength = Number(request.headers?.['content-length'] ?? 0)
    if (contentType !== 'application/json' || contentLength > MAX_BODY_BYTES) {
      return sendJson(response, 413, { code: 'request_not_accepted' })
    }
    if (!await rateLimitAllowed(request, env, now(), consumeRateLimit)) return sendJson(response, 429, { code: 'request_not_accepted' })
    const idempotencyKey = String(request.headers?.['idempotency-key'] ?? '')
    if (!/^quote:[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(idempotencyKey)) {
      return sendJson(response, 400, { code: 'request_not_accepted' })
    }
    const body = request.body
    if (Buffer.byteLength(JSON.stringify(body ?? null), 'utf8') > MAX_BODY_BYTES) {
      return sendJson(response, 413, { code: 'request_not_accepted' })
    }
    const quote = validateBody(body, env.QUOTE_PRIVACY_NOTICE_VERSION)
    if (!quote) return sendJson(response, 400, { code: 'request_not_accepted' })
    if (quote.honeypot) return response.status(204).end()

    const sandbox = env.QUOTE_EMAIL_SANDBOX !== 'false'
    const provider = makeProvider({
      provider: 'brevo',
      apiKey: env.QUOTE_EMAIL_API_KEY,
      from: env.QUOTE_EMAIL_FROM,
      senderName: 'RIDAOS PRINT',
      sandbox,
      anonymousTracking: true,
      fetchImpl,
    })
    const message = renderQuoteMessage(quote)
    let result
    try {
      result = await provider.send({
        ...message,
        to: businessContact.email,
        idempotencyKey,
      })
    } catch {
      return sendJson(response, 503, { code: 'quote_delivery_unavailable' })
    }
    if (!result?.ok) return sendJson(response, result?.retryable ? 503 : 502, { code: 'quote_delivery_unavailable' })
    return sendJson(response, 202, { status: sandbox ? 'sandbox_no_delivery' : 'received' })
  }
}

export default createQuoteSubmissionHandler()
