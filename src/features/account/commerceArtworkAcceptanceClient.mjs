function normalizeEndpoint(supabaseUrl) {
  if (typeof supabaseUrl !== 'string' || !supabaseUrl.trim()) throw new TypeError('Artwork acceptance endpoint is not configured')
  const parsed = new URL(supabaseUrl)
  const localHttp = parsed.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(parsed.hostname)
  const hostedQa = parsed.protocol === 'https:' && parsed.hostname === 'uzldkpnenmfjfwqfkhre.supabase.co'
  if ((!localHttp && !hostedQa) || parsed.username || parsed.password || parsed.search || parsed.hash || !['', '/'].includes(parsed.pathname)) {
    throw new TypeError('Artwork acceptance may target only the dedicated QA project or local Supabase')
  }
  return `${parsed.origin}/functions/v1/commerce-artwork-accept`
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
const safeErrors = new Map([
  ['order_access_required', 'Inicia sesión o usa el acceso seguro de este pedido.'],
  ['artwork_not_found', 'No se encontró el archivo o no tienes acceso a él.'],
  ['artwork_already_accepted', 'Esta versión ya se aceptó o el intento requiere actualizar el pedido.'],
  ['order_locked', 'El pedido ya no admite cambios en la aceptación del archivo.'],
  ['invalid_authentication', 'La sesión ya no es válida. Vuelve a iniciar sesión.'],
])

export function createCommerceArtworkAcceptanceClient({ supabaseUrl, anonKey, fetchImpl = globalThis.fetch }) {
  const endpoint = normalizeEndpoint(supabaseUrl)
  if (typeof anonKey !== 'string' || !anonKey.trim() || isPrivilegedKey(anonKey.trim())) {
    throw new TypeError('Artwork acceptance requires a public, non-privileged API key')
  }
  if (typeof fetchImpl !== 'function') throw new TypeError('Artwork acceptance fetch is unavailable')
  const publicKey = anonKey.trim()

  return Object.freeze({
    async acceptReference({ orderId, versionId, idempotencyKey, guestAccessToken, authorization } = {}) {
      if (!UUID_PATTERN.test(orderId ?? '') || !UUID_PATTERN.test(versionId ?? '') || !UUID_PATTERN.test(idempotencyKey ?? '')) {
        throw new TypeError('El identificador de aceptación no es válido.')
      }
      const isGuest = !authorization
      if (authorization && (typeof authorization !== 'string' || !/^Bearer [^\r\n]{16,8192}$/.test(authorization) || guestAccessToken)) {
        throw new TypeError('La sesión de cuenta no es válida para aceptar el archivo.')
      }
      if (isGuest && (typeof guestAccessToken !== 'string' || !/^[0-9a-f]{64}$/i.test(guestAccessToken))) {
        throw new TypeError('Falta el acceso seguro al pedido invitado.')
      }
      let response
      try {
        response = await fetchImpl(endpoint, {
          method: 'POST',
          headers: {
            apikey: publicKey,
            'content-type': 'application/json',
            'idempotency-key': idempotencyKey,
            ...(isGuest ? { 'x-commerce-order-token': guestAccessToken } : { authorization }),
          },
          body: JSON.stringify({ orderId, versionId, acceptanceStatementVersion: 'reference-approval-v1' }),
          cache: 'no-store',
          credentials: 'omit',
          redirect: 'error',
        })
      } catch {
        throw new Error('No se pudo registrar la aceptación. Puedes actualizar el pedido y comprobar su estado.')
      }
      let payload
      try { payload = await response.json() } catch { throw new Error('El servidor devolvió una respuesta de aceptación no válida.') }
      if (!response.ok) {
        const code = payload && typeof payload === 'object' ? payload.error : null
        throw new Error(safeErrors.get(code) ?? 'No se pudo registrar la aceptación. Inténtalo más tarde.')
      }
      if (!payload || Object.keys(payload).sort().join(',') !== 'acceptedAt,idempotentReplay,versionId'
        || payload.versionId !== versionId || typeof payload.idempotentReplay !== 'boolean'
        || typeof payload.acceptedAt !== 'string' || !Number.isFinite(Date.parse(payload.acceptedAt))) {
        throw new Error('El servidor devolvió una respuesta de aceptación no válida.')
      }
      return payload
    },
  })
}
