export const DTI_MARKETING_NOTICE_VERSION = 'ridaos-dti-marketing-draft-2026-12-07'
export const DTI_MARKETING_NOTICE_TEXT = 'Quiero recibir por email novedades, ofertas y contenidos de Ridaos Print. Es opcional, no afecta a mi pedido y puedo darme de baja cuando quiera.'
export const DTI_MARKETING_PURPOSE = 'ridaos_print_updates'
export const DTI_MARKETING_UNSUBSCRIBE_ROUTE = '#/marketing/baja'
export const DTI_MARKETING_NOTICE_APPROVAL_EVIDENCED = false
const DTI_MARKETING_ALLOWED_HOSTS = new Set([
  'dti.ridaosprint.com',
  'ridaos-git-f-2c0516-projectmanagmentnotion-costacleans-projects.vercel.app',
])

export function canSendDtiMarketing(contact) {
  return contact?.status === 'subscribed'
    && !contact?.unsubscribed_at
    && !contact?.suppressed_at
    && !contact?.suppression_reason
}

export function isDtiMarketingConsentCaptureEnabled(value, noticeApprovalEvidenced = DTI_MARKETING_NOTICE_APPROVAL_EVIDENCED) {
  return noticeApprovalEvidenced === true && value === 'true'
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export function isDtiMarketingUnsubscribeTokenId(value) {
  return typeof value === 'string' && UUID.test(value)
}

export async function createDtiMarketingUnsubscribeToken(secret, contactId) {
  if (typeof secret !== 'string' || new TextEncoder().encode(secret).length < 32 || !isDtiMarketingUnsubscribeTokenId(contactId)) {
    throw new TypeError('marketing_unsubscribe_token_unavailable')
  }
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const message = `dti-marketing-unsubscribe:v1:${contactId.toLowerCase()}`
  const signature = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message)))
  return `v1.${contactId.toLowerCase()}.${[...signature].map((byte) => byte.toString(16).padStart(2, '0')).join('')}`
}

export async function buildDtiMarketingUnsubscribeUrl(baseUrl, secret, contactId) {
  let base
  try {
    base = new URL(baseUrl)
  } catch {
    throw new TypeError('marketing_unsubscribe_url_unavailable')
  }
  const isLocalhost = ['localhost', '127.0.0.1', '[::1]'].includes(base.hostname)
  const isApprovedHost = DTI_MARKETING_ALLOWED_HOSTS.has(base.hostname)
  const isSafeLocalhost = isLocalhost && ['http:', 'https:'].includes(base.protocol)
  if ((!isSafeLocalhost && (!isApprovedHost || base.protocol !== 'https:' || base.port)) || base.username || base.password || base.search || base.hash || base.pathname !== '/') {
    throw new TypeError('marketing_unsubscribe_url_unavailable')
  }
  const token = await createDtiMarketingUnsubscribeToken(secret, contactId)
  const basePath = base.pathname === '/' ? '/' : `${base.pathname.replace(/\/+$/, '')}/`
  return `${base.origin}${basePath}${DTI_MARKETING_UNSUBSCRIBE_ROUTE}?token=${encodeURIComponent(token)}`
}

export function renderDtiMarketingEmail({ subject, preheader = '', heading, message, unsubscribeUrl }) {
  const requiredText = [subject, heading, message]
  if (requiredText.some((value) => typeof value !== 'string' || value.trim().length === 0)) {
    throw new TypeError('marketing_email_content_required')
  }
  let parsedUnsubscribeUrl
  try {
    parsedUnsubscribeUrl = new URL(unsubscribeUrl)
  } catch {
    throw new TypeError('marketing_unsubscribe_url_unavailable')
  }
  const isLocalhost = ['localhost', '127.0.0.1', '[::1]'].includes(parsedUnsubscribeUrl.hostname)
  const isApprovedHost = DTI_MARKETING_ALLOWED_HOSTS.has(parsedUnsubscribeUrl.hostname)
  const isSafeLocalhost = isLocalhost && ['http:', 'https:'].includes(parsedUnsubscribeUrl.protocol)
  const expectedHashPrefix = `${DTI_MARKETING_UNSUBSCRIBE_ROUTE}?token=`
  const unsubscribeToken = parsedUnsubscribeUrl.hash.startsWith(expectedHashPrefix)
    ? parsedUnsubscribeUrl.hash.slice(expectedHashPrefix.length)
    : ''
  if ((!isSafeLocalhost && (!isApprovedHost || parsedUnsubscribeUrl.protocol !== 'https:' || parsedUnsubscribeUrl.port))
    || parsedUnsubscribeUrl.username || parsedUnsubscribeUrl.password || parsedUnsubscribeUrl.search
    || parsedUnsubscribeUrl.pathname !== '/'
    || !/^v1\.[0-9a-f-]{36}\.[0-9a-f]{64}$/i.test(unsubscribeToken)) {
    throw new TypeError('marketing_unsubscribe_url_unavailable')
  }
  const paragraphs = message.split(/\n\s*\n/).map((text) => `<p>${escapeHtml(text).replace(/\n/g, '<br>')}</p>`).join('')
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(subject)}</title></head><body><span style="display:none!important;visibility:hidden;opacity:0;height:0;width:0;overflow:hidden">${escapeHtml(preheader)}</span><main><h1>${escapeHtml(heading)}</h1>${paragraphs}<footer><p>Recibes este mensaje porque diste tu consentimiento para comunicaciones comerciales de Ridaos Print.</p><p><a href="${escapeHtml(parsedUnsubscribeUrl.href)}">Darme de baja de comunicaciones comerciales</a></p></footer></main></body></html>`
}

export async function verifyDtiMarketingUnsubscribeToken(secret, token) {
  if (typeof secret !== 'string' || new TextEncoder().encode(secret).length < 32 || typeof token !== 'string') return null
  const match = token.match(/^v1\.([0-9a-f-]{36})\.([0-9a-f]{64})$/i)
  if (!match || !isDtiMarketingUnsubscribeTokenId(match[1])) return null
  try {
    const expected = await createDtiMarketingUnsubscribeToken(secret, match[1])
    return constantTimeEqual(expected, token.toLowerCase()) ? match[1].toLowerCase() : null
  } catch {
    return null
  }
}

function constantTimeEqual(left, right) {
  if (left.length !== right.length) return false
  let mismatch = 0
  for (let index = 0; index < left.length; index += 1) mismatch |= left.charCodeAt(index) ^ right.charCodeAt(index)
  return mismatch === 0
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character])
}
