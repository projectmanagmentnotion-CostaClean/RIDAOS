import { buildCommerceCartPricingRequest } from './commerceCartPricingRequest.mjs'

function normalizeEndpoint(supabaseUrl) {
  if (typeof supabaseUrl !== 'string' || !supabaseUrl.trim()) throw new TypeError('Commerce orders endpoint is not configured')
  const parsed = new URL(supabaseUrl)
  const localHttp = parsed.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(parsed.hostname)
  const hostedQa = parsed.protocol === 'https:' && parsed.hostname === 'uzldkpnenmfjfwqfkhre.supabase.co'
  if ((!localHttp && !hostedQa) || parsed.username || parsed.password || parsed.search || parsed.hash || !['', '/'].includes(parsed.pathname)) {
    throw new TypeError('Commerce orders may target only the dedicated QA project or local Supabase')
  }
  return `${parsed.origin}/functions/v1/commerce-orders`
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

function validateResponse(value, isGuest) {
  if (!value || typeof value !== 'object' || Array.isArray(value)
    || !/^[0-9a-f-]{36}$/i.test(value.orderId)
    || value.status !== 'awaiting_artwork' || value.paymentStatus !== 'unpaid'
    || value.paymentEligible !== false || value.currency !== 'EUR'
    || !Number.isSafeInteger(value.totalCents) || value.totalCents < 1
    || typeof value.idempotentReplay !== 'boolean'
    || (isGuest ? !/^[0-9a-f]{64}$/i.test(value.guestAccessToken) : value.guestAccessToken !== undefined)) {
    throw new Error('El servidor devolvió una confirmación de pedido no válida.')
  }
  return value
}

function pickFields(value, fields) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new TypeError('Los datos del pedido no son válidos.')
  return Object.fromEntries(fields.map((field) => [field, value[field]]))
}

function pickAddress(value) {
  return value === null ? null : pickFields(value, ['line1', 'city', 'province', 'postalCode', 'countryCode'])
}

const safeErrors = new Map([
  ['invalid_customer', 'Revisa los datos de contacto.'],
  ['invalid_billing', 'Revisa los datos de facturación.'],
  ['invalid_address', 'Revisa la dirección indicada.'],
  ['shipping_region_not_supported', 'El envío está disponible solo en la península.'],
  ['invalid_shipping', 'Revisa la modalidad de entrega.'],
  ['invalid_cart', 'La cesta contiene una configuración no válida.'],
  ['invalid_idempotency_key', 'No se pudo identificar la solicitud de pedido. Inténtalo otra vez.'],
  ['invalid_text', 'Uno de los campos supera la longitud permitida.'],
  ['legal_acceptance_required', 'Confirma las condiciones y el aviso de privacidad para continuar.'],
  ['legal_configuration_required', 'El checkout todavía no tiene documentos legales aprobados configurados.'],
  ['legal_version_mismatch', 'Las condiciones cambiaron. Vuelve a revisar los documentos actuales antes de aceptar.'],
  ['guest_access_not_configured', 'El acceso seguro para pedidos de invitado todavía no está configurado.'],
  ['guest_recovery_key_required', 'Falta la clave segura de recuperación del pedido invitado.'],
  ['order_creation_disabled', 'La creación de pedidos sigue desactivada en este entorno.'],
  ['quote_or_shipping_confirmation_required', 'Esta cesta requiere un presupuesto o una confirmación de entrega antes de continuar.'],
  ['idempotency_conflict', 'La solicitud cambió durante el reintento. Revisa la cesta antes de continuar.'],
])

/** Prepare and submit a QA-only order request; the server always leaves payment unpaid. */
export function createCommerceOrderClient({ supabaseUrl, anonKey, fetchImpl = globalThis.fetch }) {
  const endpoint = normalizeEndpoint(supabaseUrl)
  if (typeof anonKey !== 'string' || !anonKey.trim() || isPrivilegedKey(anonKey.trim())) {
    throw new TypeError('Commerce orders require a public, non-privileged API key')
  }
  anonKey = anonKey.trim()
  if (typeof fetchImpl !== 'function') throw new TypeError('Commerce order fetch is unavailable')

  return Object.freeze({
    async submitOrder({
      items,
      customer,
      billing,
      shippingMethod,
      shippingAddress,
      termsAccepted,
      privacyAcknowledged,
      termsVersion,
      privacyNoticeVersion,
      idempotencyKey,
      guestRecoveryKey,
      authorization,
      couponApplied = false,
    }) {
      if (couponApplied) throw new TypeError('No se puede crear un pedido con un cupón no validado por el servidor.')
      if (typeof termsVersion !== 'string' || !termsVersion.trim() || typeof privacyNoticeVersion !== 'string' || !privacyNoticeVersion.trim()) {
        throw new TypeError('El checkout necesita versiones legales explícitas para registrar la aceptación.')
      }
      if (typeof idempotencyKey !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(idempotencyKey)) {
        throw new TypeError('La clave de reintento del pedido no es válida.')
      }
      const isGuest = !authorization
      if (isGuest && (typeof guestRecoveryKey !== 'string' || !/^[0-9a-f]{64}$/i.test(guestRecoveryKey))) {
        throw new TypeError('Falta la clave segura de recuperación del pedido invitado.')
      }
      if (!isGuest && (typeof authorization !== 'string' || !/^Bearer [^\r\n]{16,8192}$/.test(authorization) || guestRecoveryKey)) {
        throw new TypeError('La sesión de cuenta no es válida para crear el pedido.')
      }
      const pricingRequest = buildCommerceCartPricingRequest(items, shippingMethod)
      const body = {
        customer: pickFields(customer, ['name', 'email', 'phone']),
        billing: {
          ...pickFields(billing, ['type', 'personName', 'companyName', 'taxId']),
          address: pickAddress(billing.address),
        },
        shippingMethod: pricingRequest.shippingMethod,
        shippingAddress: pickAddress(shippingAddress),
        items: pricingRequest.items,
        legal: {
          termsAccepted: termsAccepted === true,
          privacyAcknowledged: privacyAcknowledged === true,
          termsVersion: termsVersion.trim(),
          privacyNoticeVersion: privacyNoticeVersion.trim(),
        },
      }

      let response
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 12_000)
      try {
        response = await fetchImpl(endpoint, {
          method: 'POST',
          headers: {
            apikey: anonKey,
            'content-type': 'application/json',
            'idempotency-key': idempotencyKey,
            ...(isGuest ? { 'x-commerce-recovery-key': guestRecoveryKey } : { authorization }),
          },
          body: JSON.stringify(body),
          cache: 'no-store',
          credentials: 'omit',
          signal: controller.signal,
        })
      } catch {
        throw new Error('No se pudo completar la solicitud. Puedes volver a intentarlo con la misma clave de recuperación.')
      } finally {
        clearTimeout(timeout)
      }

      let payload
      try {
        payload = await response.json()
      } catch {
        throw new Error('El servidor devolvió una respuesta de pedido no válida.')
      }
      if (!response.ok) {
        const code = payload && typeof payload === 'object' ? payload.error : null
        throw new Error(safeErrors.get(code) ?? 'No se pudo registrar el pedido. Inténtalo más tarde.')
      }
      return validateResponse(payload, isGuest)
    },
  })
}

export function createCommerceGuestRecoveryKey(cryptoImpl = globalThis.crypto) {
  if (!cryptoImpl?.getRandomValues) throw new Error('La generación segura de claves no está disponible en este dispositivo.')
  const bytes = cryptoImpl.getRandomValues(new Uint8Array(32))
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}
