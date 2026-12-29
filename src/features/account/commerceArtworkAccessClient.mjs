function normalizeEndpoint(supabaseUrl) {
  if (typeof supabaseUrl !== 'string' || !supabaseUrl.trim()) throw new TypeError('Artwork access endpoint is not configured')
  const parsed = new URL(supabaseUrl)
  const localHttp = parsed.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(parsed.hostname)
  const hostedQa = parsed.protocol === 'https:' && parsed.hostname === 'uzldkpnenmfjfwqfkhre.supabase.co'
  if ((!localHttp && !hostedQa) || parsed.username || parsed.password || parsed.search || parsed.hash || !['', '/'].includes(parsed.pathname)) {
    throw new TypeError('Artwork access may target only the dedicated QA project or local Supabase')
  }
  return { origin: parsed.origin, endpoint: `${parsed.origin}/functions/v1/commerce-artwork-access` }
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
const TOKEN_PATTERN = /^[0-9a-f]{64}$/i
const MAX_FILE_BYTES = 20 * 1024 * 1024
const SAFE_ERRORS = new Map([
  ['order_access_required', 'Inicia sesión o usa el acceso seguro de este pedido.'],
  ['artwork_not_found', 'No se encontró el archivo o no tienes acceso a él.'],
  ['invalid_authentication', 'La sesión ya no es válida. Vuelve a iniciar sesión.'],
])

async function readBoundedBlob(response) {
  if (!response.body) throw new Error('No se pudo recuperar el archivo privado. Inténtalo más tarde.')
  const reader = response.body.getReader()
  const chunks = []
  let totalBytes = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      totalBytes += value.byteLength
      if (totalBytes > MAX_FILE_BYTES) {
        await reader.cancel()
        throw new Error('El archivo privado supera el límite permitido.')
      }
      chunks.push(value)
    }
  } finally {
    reader.releaseLock()
  }
  if (totalBytes < 1) throw new Error('El archivo privado está vacío.')
  return new Blob(chunks, { type: response.headers.get('content-type') ?? 'application/octet-stream' })
}

export function createCommerceArtworkAccessClient({ supabaseUrl, anonKey, fetchImpl = globalThis.fetch }) {
  const { origin, endpoint } = normalizeEndpoint(supabaseUrl)
  if (typeof anonKey !== 'string' || !anonKey.trim() || isPrivilegedKey(anonKey.trim())) {
    throw new TypeError('Artwork access requires a public, non-privileged API key')
  }
  if (typeof fetchImpl !== 'function') throw new TypeError('Artwork access fetch is unavailable')
  const publicKey = anonKey.trim()

  async function downloadFile({ orderId, versionId, guestAccessToken, authorization } = {}) {
    if (!UUID_PATTERN.test(orderId ?? '') || !UUID_PATTERN.test(versionId ?? '')) throw new TypeError('El identificador del archivo no es válido.')
    const isGuest = !authorization
    if (authorization && (typeof authorization !== 'string' || !/^Bearer [^\r\n]{16,8192}$/.test(authorization) || guestAccessToken)) {
      throw new TypeError('La sesión de cuenta no es válida para descargar el archivo.')
    }
    if (isGuest && (typeof guestAccessToken !== 'string' || !TOKEN_PATTERN.test(guestAccessToken))) {
      throw new TypeError('Falta el acceso seguro al pedido invitado.')
    }
    const url = new URL(endpoint)
    url.searchParams.set('orderId', orderId)
    url.searchParams.set('versionId', versionId)
    const headers = { apikey: publicKey }
    if (isGuest) headers['x-commerce-order-token'] = guestAccessToken
    else headers.authorization = authorization
    let response
    try {
      response = await fetchImpl(url, { method: 'GET', headers, cache: 'no-store', credentials: 'omit', redirect: 'error' })
    } catch {
      throw new Error('No se pudo preparar la descarga. Inténtalo más tarde.')
    }
    let payload
    try { payload = await response.json() } catch { throw new Error('El servidor devolvió una respuesta de descarga no válida.') }
    if (!response.ok) {
      const code = payload && typeof payload === 'object' ? payload.error : null
      throw new Error(SAFE_ERRORS.get(code) ?? 'No se pudo preparar la descarga. Inténtalo más tarde.')
    }
    if (!payload || Object.keys(payload).sort().join(',') !== 'downloadName,expiresIn,signedUrl'
      || !Number.isSafeInteger(payload.expiresIn) || payload.expiresIn < 1 || payload.expiresIn > 60
      || typeof payload.signedUrl !== 'string'
      || typeof payload.downloadName !== 'string' || !/^ridaos-arte-v[1-9]\d{0,3}\.(?:png|pdf|ai|psd|svg|cdr)$/.test(payload.downloadName)) {
      throw new Error('El servidor devolvió una respuesta de descarga no válida.')
    }
    let signedUrl
    try { signedUrl = new URL(payload.signedUrl) } catch { throw new Error('El servidor devolvió una respuesta de descarga no válida.') }
    if (signedUrl.origin !== origin || !signedUrl.pathname.startsWith('/storage/v1/object/sign/dti-artwork/')
      || signedUrl.username || signedUrl.password || signedUrl.hash) {
      throw new Error('El servidor devolvió una ruta de descarga no permitida.')
    }
    let fileResponse
    try {
      fileResponse = await fetchImpl(signedUrl, { method: 'GET', cache: 'no-store', credentials: 'omit', redirect: 'error' })
    } catch {
      throw new Error('No se pudo recuperar el archivo privado. Inténtalo más tarde.')
    }
    if (!fileResponse.ok) throw new Error('No se pudo recuperar el archivo privado. Inténtalo más tarde.')
    const declaredSize = fileResponse.headers.get('content-length')
    if (declaredSize && (!/^\d+$/.test(declaredSize) || Number(declaredSize) > MAX_FILE_BYTES)) {
      throw new Error('El archivo privado supera el límite permitido.')
    }
    let blob
    try { blob = await readBoundedBlob(fileResponse) } catch (error) {
      if (error instanceof Error && error.message === 'El archivo privado supera el límite permitido.') throw error
      throw new Error('No se pudo recuperar el archivo privado. Inténtalo más tarde.')
    }
    return { blob, downloadName: payload.downloadName }
  }

  return Object.freeze({ downloadFile })
}
