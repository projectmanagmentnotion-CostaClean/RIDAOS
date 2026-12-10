import {
  DTI_NOTIFICATION_TEMPLATES,
  dtiNotificationIdempotencyKey,
  renderDtiCustomerEmail,
} from './dtiNotifications.mjs'
import { DTI_BREVO_REPLY_TO, DTI_BREVO_SENDER } from './dtiBrevoIdentity.mjs'

const SAFE_ERROR = Object.freeze({
  permanent: 'provider_rejected',
  transient: 'provider_unavailable',
  uncertain: 'provider_result_unknown',
  missingOrder: 'order_unavailable',
})

/** Processes an already-authorized service-role client. No email is logged. */
export async function processDtiNotificationBatch({ admin, provider, batchSize = 10, logger = () => {} }) {
  const { data: claimed, error: claimError } = await admin.rpc('dti_claim_customer_notifications', { p_batch_size: batchSize })
  if (claimError) {
    logger({ event: 'dti_notification_claim_failed', code: 'database_unavailable' })
    return { claimed: 0, sent: 0, retried: 0, failed: 0, uncertain: 0, error: 'database_unavailable' }
  }

  const summary = { claimed: claimed?.length ?? 0, sent: 0, retried: 0, failed: 0, uncertain: 0 }
  for (const notification of claimed ?? []) {
    let errorCode = SAFE_ERROR.transient
    let isPermanent = false
    let sendStarted = false
    let sendOutcomeKnown = false
    try {
      if (!Object.hasOwn(DTI_NOTIFICATION_TEMPLATES, notification.notification_key)) {
        errorCode = 'template_unsupported'
        isPermanent = true
        throw new Error('notification_template_unsupported')
      }
      const { data: order, error: orderError } = await admin
        .from('dti_orders')
        .select('id,customer_email,meters,shipping_method,tracking_reference')
        .eq('id', notification.order_id)
        .maybeSingle()
      if (orderError || !order) {
        errorCode = SAFE_ERROR.missingOrder
        isPermanent = true
        throw new Error('notification_order_unavailable')
      }

      const email = renderDtiCustomerEmail(notification.notification_key, {
        reference: `DTI-${String(order.id).slice(0, 8).toUpperCase()}`,
        meters: Number(order.meters),
        fulfilment: order.shipping_method === 'pickup' ? 'pickup' : 'shipping',
        trackingReference: order.tracking_reference,
      })
      sendStarted = true
      let result
      try {
        result = await provider.send({
          to: order.customer_email,
          ...email,
          idempotencyKey: dtiNotificationIdempotencyKey(notification.source_event_id, notification.notification_key),
        })
      } catch {
        result = { ok: false, uncertain: true }
      }
      if (result?.uncertain === true) {
        await markNotificationUncertain(admin, notification, result?.reconciliationKey, logger, summary)
        continue
      }
      sendOutcomeKnown = result?.ok === true || result?.permanent === true || result?.retryable === true
      if (!sendOutcomeKnown) {
        await markNotificationUncertain(admin, notification, result?.reconciliationKey, logger, summary)
        continue
      }
      if (!result?.ok) {
        isPermanent = result?.permanent === true
        errorCode = isPermanent ? SAFE_ERROR.permanent : SAFE_ERROR.transient
        throw new Error('notification_provider_rejected')
      }

      const { data: completed, error: completeError } = await admin.rpc('dti_complete_customer_notification', {
        p_outbox_id: notification.id,
      })
      if (completeError || completed !== true) {
        await markNotificationUncertain(admin, notification, undefined, logger, summary)
        continue
      }
      summary.sent += 1
      logger({ event: 'dti_notification_sent', notificationId: notification.id, notificationKey: notification.notification_key, attempt: notification.attempt_count })
    } catch {
      if (sendStarted && !sendOutcomeKnown) {
        await markNotificationUncertain(admin, notification, undefined, logger, summary)
        continue
      }
      const { data: failed, error: failError } = await admin.rpc('dti_fail_customer_notification', {
        p_outbox_id: notification.id,
        p_safe_error_code: errorCode,
      })
      if (failError || failed !== true) {
        logger({ event: 'dti_notification_state_update_failed', code: 'database_unavailable', notificationId: notification.id, notificationKey: notification.notification_key })
        summary.failed += 1
        continue
      }
      if (isPermanent || notification.attempt_count >= 6) summary.failed += 1
      else summary.retried += 1
      logger({ event: 'dti_notification_delivery_failed', code: errorCode, notificationId: notification.id, notificationKey: notification.notification_key, attempt: notification.attempt_count })
    }
  }
  return summary
}

async function markNotificationUncertain(admin, notification, reconciliationKey, logger, summary) {
  let marked = null
  let error = true
  try {
    const result = await admin.rpc('dti_mark_customer_notification_uncertain', {
      p_outbox_id: notification.id,
      p_safe_error_code: SAFE_ERROR.uncertain,
    })
    marked = result?.data
    error = result?.error
  } catch {
    error = true
  }
  summary.uncertain += 1
  logger({
    event: marked === true && !error ? 'dti_notification_delivery_uncertain' : 'dti_notification_reconciliation_required',
    code: SAFE_ERROR.uncertain,
    notificationId: notification.id,
    notificationKey: notification.notification_key,
    ...(reconciliationKey ? { reconciliationKey } : {}),
  })
}

/** Resend adapter. Retries use the same key and exact payload for 24 hours. */
export function createResendDtiProvider({ apiKey, from, fetchImpl = fetch }) {
  if (!apiKey || !from) throw new TypeError('Email provider configuration is incomplete')
  return {
    async send({ to, subject, html, text, idempotencyKey }) {
      try {
        const response = await fetchImpl('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            authorization: `Bearer ${apiKey}`,
            'content-type': 'application/json',
            'idempotency-key': idempotencyKey,
          },
          body: JSON.stringify({ from, to: [to], subject, html, text }),
          signal: AbortSignal.timeout(8_000),
        })
        if (response.ok) return { ok: true }
        if (response.status === 429) return { ok: false, retryable: true }
        if (response.status >= 500 || response.status === 409) return { ok: false, uncertain: true }
        return { ok: false, permanent: response.status >= 400 }
      } catch {
        return { ok: false, uncertain: true }
      }
    },
  }
}

/** Brevo adapter using a scoped, short-lived OAuth M2M token. */
export function createBrevoDtiProvider({ clientId, clientSecret, from, senderName, replyTo, replyToName, fetchImpl = fetch, now = () => Date.now() }) {
  if (!clientId || !clientSecret || !from) throw new TypeError('Email provider configuration is incomplete')

  const tokenUrl = 'https://api.brevo.com/realms/partner/oauth/token'
  const requiredScope = 'transactional.email:write'
  let cachedToken
  let tokenExpiresAt = 0
  let tokenRequest

  async function getAccessToken() {
    if (cachedToken && now() < tokenExpiresAt - 30_000) return { ok: true, accessToken: cachedToken }
    if (tokenRequest) return tokenRequest

    tokenRequest = (async () => {
      let response
      try {
        response = await fetchImpl(tokenUrl, {
          method: 'POST',
          headers: {
            accept: 'application/json',
            'content-type': 'application/x-www-form-urlencoded',
          },
          body: new URLSearchParams({
            grant_type: 'client_credentials',
            client_id: clientId,
            client_secret: clientSecret,
            scope: requiredScope,
          }).toString(),
          signal: AbortSignal.timeout(8_000),
        })
      } catch {
        return { ok: false, retryable: true }
      }

      if (!response.ok) {
        return response.status === 429 || response.status >= 500
          ? { ok: false, retryable: true }
          : { ok: false, permanent: true }
      }

      let body
      try {
        body = await response.json()
      } catch {
        return { ok: false, permanent: true }
      }

      const expiresIn = Number(body?.expires_in)
      if (
        typeof body?.access_token !== 'string'
        || body.access_token.length === 0
        || typeof body?.token_type !== 'string'
        || body.token_type.toLowerCase() !== 'bearer'
        || body.scope !== requiredScope
        || !Number.isFinite(expiresIn)
        || expiresIn <= 0
      ) {
        return { ok: false, permanent: true }
      }

      cachedToken = body.access_token
      tokenExpiresAt = now() + expiresIn * 1000
      return { ok: true, accessToken: cachedToken }
    })()

    try {
      return await tokenRequest
    } finally {
      tokenRequest = undefined
    }
  }

  return {
    async send({ to, subject, html, text, idempotencyKey }) {
      let providerKey
      try {
        providerKey = await brevoIdempotencyUuid(idempotencyKey)
      } catch {
        return { ok: false, retryable: true }
      }

      const token = await getAccessToken()
      if (!token.ok) return token

      try {
        const response = await fetchImpl('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: {
            authorization: 'Bearer ' + token.accessToken,
            'content-type': 'application/json',
          },
          body: JSON.stringify({
            sender: { email: from, ...(senderName ? { name: senderName } : {}) },
            to: [{ email: to }],
            ...(replyTo ? { replyTo: { email: replyTo, ...(replyToName ? { name: replyToName } : {}) } } : {}),
            subject,
            htmlContent: html,
            textContent: text,
            tags: [providerKey],
            headers: { idempotencyKey: providerKey },
          }),
          signal: AbortSignal.timeout(8_000),
        })
        if (response.ok) return { ok: true }
        if (response.status === 401) {
          // Drop only the rejected token; the outbox will retry with a fresh token.
          if (cachedToken === token.accessToken) {
            cachedToken = undefined
            tokenExpiresAt = 0
          }
          return { ok: false, retryable: true }
        }
        if (response.status === 400) {
          const body = await response.json().catch(() => null)
          if (body?.code === 'duplicate_parameter') {
            return { ok: false, uncertain: true, reconciliationKey: providerKey }
          }
        }
        if (response.status === 429) return { ok: false, retryable: true }
        if (response.status >= 500 || response.status === 409) return { ok: false, uncertain: true, reconciliationKey: providerKey }
        return { ok: false, permanent: response.status >= 400 }
      } catch {
        return { ok: false, uncertain: true, reconciliationKey: providerKey }
      }
    },
  }
}
/** Deterministic UUID required by Brevo; derived only from the non-PII outbox key. */
export async function brevoIdempotencyUuid(idempotencyKey) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(idempotencyKey))))
  const bytes = digest.slice(0, 16)
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

/** Selects a transport adapter without exposing provider details to business events. */
export function createDtiEmailProvider({ provider, apiKey, clientId, clientSecret, from, senderName, replyTo, replyToName, fetchImpl = fetch }) {
  if (provider === 'resend') return createResendDtiProvider({ apiKey, from, fetchImpl })
  if (provider === 'brevo') {
    const useDtiIdentityDefaults = from == null
    return createBrevoDtiProvider({
      clientId,
      clientSecret,
      from: useDtiIdentityDefaults ? DTI_BREVO_SENDER.email : from,
      senderName: senderName ?? (useDtiIdentityDefaults ? DTI_BREVO_SENDER.name : undefined),
      replyTo: replyTo ?? (useDtiIdentityDefaults ? DTI_BREVO_REPLY_TO.email : undefined),
      replyToName: replyToName ?? (useDtiIdentityDefaults ? DTI_BREVO_REPLY_TO.name : undefined),
      fetchImpl,
    })
  }
  throw new TypeError('Unsupported DTI email provider')
}
export function authorizeDtiWorker(request, expectedToken) {
  const supplied = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? ''
  if (!expectedToken || expectedToken.length < 32 || supplied.length !== expectedToken.length) return false
  let difference = 0
  for (let index = 0; index < supplied.length; index += 1) difference |= supplied.charCodeAt(index) ^ expectedToken.charCodeAt(index)
  return difference === 0
}
