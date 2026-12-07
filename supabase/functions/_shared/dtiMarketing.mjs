export const DTI_MARKETING_NOTICE_VERSION = 'ridaos-dti-marketing-draft-2026-12-07'
export const DTI_MARKETING_NOTICE_TEXT = 'Quiero recibir por email novedades, ofertas y contenidos de Ridaos Print. Es opcional, no afecta a mi pedido y puedo darme de baja cuando quiera.'
export const DTI_MARKETING_PURPOSE = 'ridaos_print_updates'

export function canSendDtiMarketing(contact) {
  return contact?.status === 'subscribed' && !contact?.unsubscribed_at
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
