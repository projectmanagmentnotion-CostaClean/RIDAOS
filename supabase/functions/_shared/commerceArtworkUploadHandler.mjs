import { DTI_MAX_FILE_BYTES, normalizeDtiArtworkMetadata, sha256Hex, validateDtiArtworkBytes, dtiCorsHeaders } from './dtiCommerce.mjs'

const MAX_MULTIPART_BYTES = DTI_MAX_FILE_BYTES + 1_048_576
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const TOKEN_PATTERN = /^[0-9a-f]{64}$/i
const jsonHeaders = Object.freeze({
  'content-type': 'application/json',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
})

class UploadTooLargeError extends Error {}

function reply(status, body, corsHeaders) {
  return new Response(status === 204 ? null : JSON.stringify(body), { status, headers: { ...jsonHeaders, ...Object.fromEntries(corsHeaders) } })
}

async function parseBoundedFormData(request) {
  const declaredLength = request.headers.get('content-length')
  if (declaredLength !== null && (!/^\d+$/.test(declaredLength) || Number(declaredLength) > MAX_MULTIPART_BYTES)) {
    throw new UploadTooLargeError()
  }
  if (!request.body) throw new TypeError('missing_request_body')
  const reader = request.body.getReader()
  const chunks = []
  let totalBytes = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      totalBytes += value.byteLength
      if (totalBytes > MAX_MULTIPART_BYTES) {
        await reader.cancel()
        throw new UploadTooLargeError()
      }
      chunks.push(value)
    }
  } finally {
    reader.releaseLock()
  }
  const body = new Uint8Array(totalBytes)
  let offset = 0
  for (const chunk of chunks) {
    body.set(chunk, offset)
    offset += chunk.byteLength
  }
  return new Request(request.url, { method: request.method, headers: request.headers, body }).formData()
}

function constantTimeHexEqual(left, right) {
  if (typeof left !== 'string' || typeof right !== 'string' || left.length !== right.length) return false
  let difference = 0
  for (let index = 0; index < left.length; index += 1) difference |= left.charCodeAt(index) ^ right.charCodeAt(index)
  return difference === 0
}

function validResult(value) {
  return value && typeof value === 'object' && typeof value.id === 'string'
    && typeof value.validationStatus === 'string' && Number.isSafeInteger(value.versionNumber)
}

async function setReviewRequired(dependencies, order, line) {
  await dependencies.setReviewRequired({ orderId: order.id, lineId: line.id })
}

/** Uploads one private line artwork version. It never authorizes or confirms payment. */
export function createCommerceArtworkUploadHandler({
  allowedOrigins,
  uploadEnabled = false,
  guestTokenSecret,
  getAuthenticatedUser,
  getOrder,
  getLine,
  getExistingVersion,
  getLatestVersionNumber,
  uploadPrivateFile,
  createVersion,
  createEvent,
  deleteVersion,
  deletePrivateFile,
  setReviewRequired: updateReviewRequired,
  validateBytes = validateDtiArtworkBytes,
  normalizeMetadata = normalizeDtiArtworkMetadata,
  hash = sha256Hex,
}) {
  const dependencies = {
    getAuthenticatedUser, getOrder, getLine, getExistingVersion, getLatestVersionNumber,
    uploadPrivateFile, createVersion, createEvent, deleteVersion, deletePrivateFile,
    setReviewRequired: updateReviewRequired,
  }
  if (Object.values(dependencies).some((value) => typeof value !== 'function')) throw new TypeError('Commerce artwork upload dependencies are unavailable')

  return async function handleCommerceArtworkUpload(request) {
    const cors = dtiCorsHeaders(request, allowedOrigins,
      'authorization, apikey, content-type, idempotency-key, x-commerce-order-token', 'POST, OPTIONS')
    const origin = request.headers.get('origin') ?? ''
    if (!origin || !cors.has('access-control-allow-origin')) return reply(403, { error: 'origin_not_allowed' }, cors)
    if (request.method === 'OPTIONS') return reply(204, {}, cors)
    if (request.method !== 'POST') return reply(405, { error: 'method_not_allowed' }, cors)
    if (uploadEnabled !== true) return reply(503, { error: 'artwork_upload_disabled' }, cors)

    const idempotencyKey = request.headers.get('idempotency-key')?.toLowerCase() ?? ''
    if (!UUID_PATTERN.test(idempotencyKey)) return reply(400, { error: 'invalid_idempotency_key' }, cors)
    let ownerId = null
    try {
      ownerId = await getAuthenticatedUser(request)
    } catch {
      return reply(401, { error: 'invalid_authentication' }, cors)
    }
    const rawToken = request.headers.get('x-commerce-order-token')
    if (ownerId && rawToken) return reply(400, { error: 'invalid_order_access' }, cors)
    if (!ownerId && (!TOKEN_PATTERN.test(rawToken ?? '') || typeof guestTokenSecret !== 'string' || guestTokenSecret.length < 32)) {
      return reply(403, { error: 'guest_order_access_unavailable' }, cors)
    }

    try {
      const form = await parseBoundedFormData(request)
      if ([...form.keys()].some((key) => !['orderId', 'lineKey', 'file'].includes(key))
        || form.getAll('orderId').length !== 1 || form.getAll('lineKey').length !== 1 || form.getAll('file').length !== 1) {
        return reply(400, { error: 'invalid_upload_request' }, cors)
      }
      const orderId = String(form.get('orderId') ?? '')
      const lineKey = String(form.get('lineKey') ?? '')
      const file = form.get('file')
      if (!UUID_PATTERN.test(orderId) || !lineKey || lineKey.length > 120 || lineKey.trim() !== lineKey || !(file instanceof File)) {
        return reply(400, { error: 'invalid_upload_request' }, cors)
      }
      if (file.size > DTI_MAX_FILE_BYTES) return reply(413, { error: 'upload_too_large' }, cors)

      const order = await getOrder(orderId)
      if (!order) return reply(404, { error: 'order_not_found' }, cors)
      let accessAllowed = Boolean(ownerId && order.owner_id === ownerId)
      if (!ownerId && order.owner_id === null && typeof order.guest_token_hash === 'string') {
        accessAllowed = constantTimeHexEqual(await hash(rawToken.toLowerCase()), order.guest_token_hash.toLowerCase())
      }
      if (!accessAllowed) return reply(403, { error: 'forbidden' }, cors)
      if (!['awaiting_artwork', 'awaiting_review'].includes(order.status) || order.payment_status !== 'unpaid') {
        return reply(409, { error: 'order_locked' }, cors)
      }

      const line = await getLine(order.id, lineKey)
      if (!line || line.order_id !== order.id) return reply(404, { error: 'order_line_not_found' }, cors)
      if (!['awaiting_artwork', 'awaiting_review'].includes(line.status)) return reply(409, { error: 'order_line_locked' }, cors)

      const metadata = normalizeMetadata({ fileName: file.name, mimeType: file.type, fileSizeBytes: file.size })
      const bytes = new Uint8Array(await file.arrayBuffer())
      const validation = await validateBytes({ format: metadata.format, bytes })
      if (!validation || !['passed', 'manual_review', 'failed'].includes(validation.status)) return reply(503, { error: 'validation_unavailable' }, cors)
      if (validation.status === 'failed') return reply(422, { error: 'server_validation_failed', reason: validation.reason }, cors)
      const validationStatus = metadata.reviewRequired ? 'manual_review' : validation.status
      const digest = await hash(bytes)
      const prior = await getExistingVersion(line.id, idempotencyKey)
      if (prior) {
        if (!constantTimeHexEqual(prior.sha256_hex, digest)) return reply(409, { error: 'upload_idempotency_conflict' }, cors)
        if (prior.validation_status === 'manual_review' || metadata.reviewRequired) await setReviewRequired(dependencies, order, line)
        return reply(200, {
          versionId: prior.id,
          version: prior.version_number,
          validation: prior.validation_status,
          reviewRequired: prior.validation_status === 'manual_review' || metadata.reviewRequired,
        }, cors)
      }

      const versionNumber = (await getLatestVersionNumber(line.id) ?? 0) + 1
      const storagePath = `commerce/${order.id}/${line.id}/${idempotencyKey}/${digest}`
      await uploadPrivateFile({ storagePath, bytes, contentType: metadata.mimeType })
      let version
      try {
        version = await createVersion({
          orderId: order.id,
          lineId: line.id,
          idempotencyKey,
          versionNumber,
          storagePath,
          fileName: metadata.safeFileName,
          format: metadata.format,
          mimeType: metadata.mimeType,
          fileSizeBytes: file.size,
          sha256Hex: digest,
          validationStatus,
          validationSummary: {
            reason: validation.reason ?? null,
            dimensions: validation.dimensions ?? null,
            reviewRequired: validationStatus === 'manual_review',
          },
          uploadedBy: ownerId,
        })
        if (!validResult(version)) throw new Error('version_persistence_failed')
        await createEvent({
          versionId: version.id,
          orderId: order.id,
          lineId: line.id,
          actorUserId: ownerId,
          actorKind: 'customer',
          idempotencyKey: `commerce-upload:${version.id}`,
          details: { validation: validationStatus, sha256: digest },
        })
      } catch (error) {
        if (version?.id) await deleteVersion(version.id).catch(() => undefined)
        await deletePrivateFile(storagePath).catch(() => undefined)
        if (error?.code === '23505') return reply(409, { error: 'retry_upload_with_same_idempotency_key' }, cors)
        throw error
      }

      const reviewRequired = validationStatus === 'manual_review'
      if (reviewRequired) await setReviewRequired(dependencies, order, line)
      return reply(201, {
        versionId: version.id,
        version: version.versionNumber,
        validation: version.validationStatus,
        reviewRequired,
      }, cors)
    } catch (error) {
      if (error instanceof UploadTooLargeError) return reply(413, { error: 'upload_too_large' }, cors)
      if (error instanceof TypeError || error instanceof RangeError) return reply(400, { error: 'invalid_upload_request' }, cors)
      return reply(503, { error: 'upload_unavailable' }, cors)
    }
  }
}
