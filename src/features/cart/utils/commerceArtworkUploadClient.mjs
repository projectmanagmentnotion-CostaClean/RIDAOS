function normalizeEndpoint(supabaseUrl) {
  if (typeof supabaseUrl !== 'string' || !supabaseUrl.trim()) throw new TypeError('Commerce artwork endpoint is not configured')
  const parsed = new URL(supabaseUrl)
  const localHttp = parsed.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(parsed.hostname)
  const hostedQa = parsed.protocol === 'https:' && parsed.hostname === 'uzldkpnenmfjfwqfkhre.supabase.co'
  if ((!localHttp && !hostedQa) || parsed.username || parsed.password || parsed.search || parsed.hash || !['', '/'].includes(parsed.pathname)) {
    throw new TypeError('Commerce artwork may target only the dedicated QA project or local Supabase')
  }
  return `${parsed.origin}/functions/v1/commerce-artwork`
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

function validUuid(value) {
  return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
}

function validateResponse(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)
    || !validUuid(value.versionId) || !Number.isSafeInteger(value.version) || value.version < 1
    || !['passed', 'manual_review'].includes(value.validation) || typeof value.reviewRequired !== 'boolean'
    || value.reviewRequired !== (value.validation === 'manual_review')) {
    throw new Error('El servidor devolvió una confirmación de archivo no válida.')
  }
  return value
}

const safeErrors = new Map([
  ['artwork_upload_disabled', 'La subida de archivos sigue desactivada en este entorno.'],
  ['guest_order_access_unavailable', 'No se pudo validar el acceso a este pedido.'],
  ['order_not_found', 'No se encontró el pedido.'],
  ['order_line_not_found', 'No se encontró la línea del pedido.'],
  ['forbidden', 'No tienes acceso a este pedido.'],
  ['order_locked', 'El pedido ya no admite cambios de archivo.'],
  ['order_line_locked', 'Esta línea ya no admite cambios de archivo.'],
  ['upload_too_large', 'El archivo supera el límite de 20 MB.'],
  ['server_validation_failed', 'El archivo no supera la validación técnica inicial.'],
  ['upload_idempotency_conflict', 'La clave de reintento ya corresponde a otro archivo.'],
  ['retry_upload_with_same_idempotency_key', 'Vuelve a intentar la misma subida con su clave original.'],
])

/** Prepare and submit one private artwork version to Commerce QA. */
export function createCommerceArtworkUploadClient({ supabaseUrl, anonKey, fetchImpl = globalThis.fetch }) {
  const endpoint = normalizeEndpoint(supabaseUrl)
  if (typeof anonKey !== 'string' || !anonKey.trim() || isPrivilegedKey(anonKey.trim())) {
    throw new TypeError('Commerce artwork requires a public, non-privileged API key')
  }
  if (typeof fetchImpl !== 'function') throw new TypeError('Commerce artwork fetch is unavailable')
  const publicKey = anonKey.trim()

  return Object.freeze({
    async uploadArtwork({ orderId, lineKey, file, idempotencyKey, guestAccessToken, authorization }) {
      if (!validUuid(orderId) || typeof lineKey !== 'string' || !lineKey || lineKey.length > 120 || lineKey.trim() !== lineKey) {
        throw new TypeError('La línea del pedido no es válida.')
      }
      if (!validUuid(idempotencyKey)) throw new TypeError('La clave de reintento del archivo no es válida.')
      if (typeof File === 'undefined' || !(file instanceof File) || file.size < 1 || file.size > 20 * 1024 * 1024) {
        throw new TypeError('Selecciona un archivo válido de hasta 20 MB.')
      }
      const isGuest = !authorization
      if (isGuest && (typeof guestAccessToken !== 'string' || !/^[0-9a-f]{64}$/i.test(guestAccessToken))) {
        throw new TypeError('Falta el acceso seguro al pedido invitado.')
      }
      if (!isGuest && (typeof authorization !== 'string' || !/^Bearer [^\r\n]{16,8192}$/.test(authorization) || guestAccessToken)) {
        throw new TypeError('La sesión de cuenta no es válida para subir el archivo.')
      }

      const form = new FormData()
      form.set('orderId', orderId)
      form.set('lineKey', lineKey)
      form.set('file', file, file.name)
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 30_000)
      let response
      try {
        response = await fetchImpl(endpoint, {
          method: 'POST',
          headers: {
            apikey: publicKey,
            'idempotency-key': idempotencyKey,
            ...(isGuest ? { 'x-commerce-order-token': guestAccessToken } : { authorization }),
          },
          body: form,
          cache: 'no-store',
          credentials: 'omit',
          signal: controller.signal,
        })
      } catch {
        throw new Error('No se pudo completar la subida. Puedes volver a intentarlo con la misma clave.')
      } finally {
        clearTimeout(timeout)
      }

      let payload
      try {
        payload = await response.json()
      } catch {
        throw new Error('El servidor devolvió una respuesta de archivo no válida.')
      }
      if (!response.ok) {
        const code = payload && typeof payload === 'object' ? payload.error : null
        throw new Error(safeErrors.get(code) ?? 'No se pudo subir el archivo. Inténtalo más tarde.')
      }
      return validateResponse(payload)
    },
  })
}
