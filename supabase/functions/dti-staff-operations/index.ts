import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.95.0'
import { dtiCorsHeaders, dtiCorsOriginsForProject } from '../_shared/dtiCommerce.mjs'
import { DTI_QA_CLEANUP_PROJECT_REF, validateDtiQaArtworkCleanup, validateDtiQaGuestOrderCleanup } from '../_shared/dtiQaCleanup.mjs'
import { dtiNotificationIdempotencyKey } from '../_shared/dtiNotifications.mjs'
import { brevoIdempotencyUuid } from '../_shared/dtiNotificationWorker.mjs'
import { validateDtiNotificationResolution } from '../_shared/dtiNotificationReconciliation.mjs'

const cors = (request: Request) => dtiCorsHeaders(request, dtiCorsOriginsForProject(Deno.env.get('DTI_ALLOWED_ORIGIN') ?? '', Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('DTI_ALLOWED_ORIGIN_EXTRA') ?? '', Deno.env.get('DTI_ALLOWED_ORIGIN_APPEND') ?? ''), 'authorization, apikey, content-type, idempotency-key', 'POST, OPTIONS')
const reply = (request: Request, body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...Object.fromEntries(cors(request)), 'content-type': 'application/json', 'cache-control': 'no-store' } })

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: request.headers.get('origin') && !cors(request).has('access-control-allow-origin') ? 403 : 200, headers: cors(request) })
  if (request.method !== 'POST') return reply(request, { error: 'method_not_allowed' }, 405)
  try {
    const url = Deno.env.get('SUPABASE_URL'), serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    if (!url || !serviceKey) return reply(request, { error: 'service_unavailable' }, 503)
    const body = await request.json()
    if (body.action === 'cleanup_qa_synthetic_guest_order') {
      let projectHost = ''
      try { projectHost = new URL(url).hostname } catch { return reply(request, { error: 'cleanup_unavailable' }, 503) }
      if (projectHost !== `${DTI_QA_CLEANUP_PROJECT_REF}.supabase.co` || !cors(request).has('access-control-allow-origin')) return reply(request, { error: 'cleanup_unavailable' }, 403)
      const cleanupIdempotencyKey = request.headers.get('idempotency-key')
      if (!cleanupIdempotencyKey || !/^[A-Za-z0-9_-]{16,100}$/.test(cleanupIdempotencyKey)) return reply(request, { error: 'idempotency_key_required' }, 400)
      const orderId = body.orderId
      if (typeof orderId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(orderId)
        || typeof body.guestAccessToken !== 'string' || body.guestAccessToken.length < 32 || body.guestAccessToken.length > 256) return reply(request, { error: 'invalid_cleanup_request' }, 400)
      const admin = createClient(url, serviceKey, { auth: { persistSession: false } })
      const { data: order, error: orderError } = await admin.from('dti_orders')
        .select('id,idempotency_key,customer_email,owner_id,guest_access_token_hash,adaptation_requested,status,payment_status,total_cents,currency_code,adaptation_quote_id')
        .eq('id', orderId).maybeSingle()
      if (orderError) return reply(request, { error: 'cleanup_unavailable' }, 503)
      if (!order) return reply(request, { orderId, alreadyCleaned: true })
      const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(body.guestAccessToken)))
      const guestTokenHash = Array.from(digest, (byte) => byte.toString(16).padStart(2, '0')).join('')
      const { data: attempts, error: attemptsError } = await admin.from('dti_payment_attempts')
        .select('id,status,stripe_payment_intent_id,amount_cents,currency_code').eq('order_id', orderId)
      if (attemptsError) return reply(request, { error: 'cleanup_unavailable' }, 503)
      const stripeKey = Deno.env.get('STRIPE_SECRET_KEY') ?? ''
      if (!stripeKey.startsWith('sk_test_')) return reply(request, { error: 'test_stripe_unavailable' }, 503)
      const stripeIntents = []
      for (const attempt of attempts ?? []) {
        if (typeof attempt.stripe_payment_intent_id !== 'string') return reply(request, { error: 'cleanup_order_not_eligible' }, 409)
        const stripeResponse = await fetch(`https://api.stripe.com/v1/payment_intents/${encodeURIComponent(attempt.stripe_payment_intent_id)}?expand%5B%5D=latest_charge`, {
          headers: { authorization: `Bearer ${stripeKey}` },
        })
        if (!stripeResponse.ok) return reply(request, { error: 'stripe_test_verification_failed' }, 502)
        const intent = await stripeResponse.json()
        stripeIntents.push(intent)
      }
      const validated = validateDtiQaGuestOrderCleanup({ projectUrl: url, orderId, confirmation: body.confirmation, order,
        guestTokenHash, paymentAttempts: attempts ?? [], stripeIntents })
      if (!validated.ok) return reply(request, { error: 'cleanup_order_not_eligible' }, 409)
      const { data: bucketData, error: bucketError } = await admin.storage.getBucket('dti-artwork')
      if (bucketError || !bucketData) return reply(request, { error: 'cleanup_unavailable' }, 503)
      const { data: artworkFiles, error: filesError } = await admin.from('dti_artwork_files').select('id,order_id').eq('order_id', orderId)
      if (filesError) return reply(request, { error: 'cleanup_unavailable' }, 503)
      const fileIds = (artworkFiles ?? []).map((file) => file.id)
      const { data: artworkVersions, error: versionsError } = fileIds.length
        ? await admin.from('dti_artwork_versions').select('artwork_file_id,bucket_id,storage_path').in('artwork_file_id', fileIds)
        : { data: [], error: null }
      if (versionsError) return reply(request, { error: 'cleanup_unavailable' }, 503)
      const pathsCheck = validateDtiQaArtworkCleanup({ projectUrl: url, orderId, confirmation: `DELETE_DTI_QA_ARTWORK:${orderId}`,
        order: { ...order, status: 'awaiting_artwork_review', adaptation_requested: true, payment_status: 'not_ready' }, owner: { id: null, email: order.customer_email, app_metadata: { dti_qa_synthetic: true } },
        paymentAttempts: [], bucket: bucketData, artworkFiles: artworkFiles ?? [], artworkVersions: artworkVersions ?? [] })
      if (!pathsCheck.ok) return reply(request, { error: 'cleanup_order_not_eligible' }, 409)
      const { data: outbox, error: outboxError } = await admin.from('dti_notification_outbox')
        .select('id,delivery_status,attempt_count,sent_at,claimed_at,send_suppressed_at').eq('order_id', orderId)
      if (outboxError) return reply(request, { error: 'cleanup_unavailable' }, 503)
      if ((outbox ?? []).some((item) => item.delivery_status !== 'pending' || item.attempt_count !== 0
        || item.sent_at !== null || item.claimed_at !== null || item.send_suppressed_at !== null)) {
        return reply(request, { error: 'cleanup_notification_not_unsent' }, 409)
      }
      if ((outbox ?? []).length) {
        const { count, error: reconciliationError } = await admin.from('dti_notification_reconciliations').select('id', { count: 'exact', head: true }).in('outbox_id', outbox.map((item) => item.id))
        if (reconciliationError || (count ?? 0) > 0) return reply(request, { error: 'cleanup_audit_reference_present' }, 409)
      }
      if (pathsCheck.paths.length) {
        const { error: removeError } = await admin.storage.from('dti-artwork').remove(pathsCheck.paths)
        if (removeError) return reply(request, { error: 'cleanup_failed' }, 502)
      }
      if ((attempts ?? []).length) {
        const { error: paymentDeleteError } = await admin.from('dti_payment_attempts').delete().eq('order_id', orderId)
        if (paymentDeleteError) return reply(request, { error: 'cleanup_failed' }, 502)
      }
      if (order.adaptation_quote_id) {
        const { error: quoteLinkError } = await admin.from('dti_orders').update({ adaptation_quote_id: null }).eq('id', orderId)
        if (quoteLinkError) return reply(request, { error: 'cleanup_failed' }, 502)
      }
      const { error: orderDeleteError } = await admin.from('dti_orders').delete().eq('id', orderId)
      if (orderDeleteError) return reply(request, { error: 'cleanup_failed' }, 502)
      return reply(request, { orderId, objectsRemoved: pathsCheck.paths.length, paymentAttemptsRemoved: attempts?.length ?? 0, orderRemoved: true, stripeWebhookEventsPreserved: true })
    }
    const authorization = request.headers.get('authorization')
    if (!authorization) return reply(request, { error: 'authentication_required' }, 401)
    const userClient = createClient(url, Deno.env.get('SUPABASE_ANON_KEY') ?? '', { global: { headers: { Authorization: authorization } } })
    const { data: { user }, error: authError } = await userClient.auth.getUser()
    if (authError || !user) return reply(request, { error: 'invalid_authentication' }, 401)
    if (body.action === 'cleanup_qa_synthetic_artwork') {
      let projectHost = ''
      try { projectHost = new URL(url).hostname } catch { return reply(request, { error: 'cleanup_unavailable' }, 503) }
      if (projectHost !== `${DTI_QA_CLEANUP_PROJECT_REF}.supabase.co`) return reply(request, { error: 'unknown_action' }, 404)
      const cleanupIdempotencyKey = request.headers.get('idempotency-key')
      if (!cleanupIdempotencyKey || !/^[A-Za-z0-9_-]{16,100}$/.test(cleanupIdempotencyKey)) return reply(request, { error: 'idempotency_key_required' }, 400)
    }
    const admin = createClient(url, serviceKey, { auth: { persistSession: false } })
    const { data: permissionRows, error: permissionError } = await admin.from('dti_staff_permissions')
      .select('permission').eq('user_id', user.id)
    if (permissionError) throw permissionError
    const permissions = (permissionRows ?? []).map((row) => row.permission)
    if (body.action === 'list_orders') {
      const canViewOrders = permissions.some((permission) => ['review_artwork', 'manage_quotes', 'manage_production', 'manage_payments'].includes(permission))
      const canViewNotifications = permissions.includes('manage_notifications')
      if (!canViewOrders && !canViewNotifications) {
        return reply(request, { error: 'insufficient_staff_permission' }, 403)
      }
      let orders: Record<string, unknown>[] = []
      if (canViewOrders) {
        const { data, error: ordersError } = await admin.from('dti_orders')
          .select('id,customer_name,meters,useful_width_mm,shipping_method,shipping_total_cents,total_cents,currency_code,status,payment_status,adaptation_requested,preparation_working_days,estimated_dispatch_date,confirmed_lead_time,lead_time_confirmed_at,production_started_at,quality_control_completed_at,dispatch_ready_at,dispatched_at,picked_up_at,tracking_reference,created_at')
          .order('created_at', { ascending: false }).limit(100)
        if (ordersError) throw ordersError
        orders = (data ?? []) as Record<string, unknown>[]
      }
      let notifications: Record<string, unknown>[] = []
      let notificationAudit: Record<string, unknown>[] = []
      if (canViewNotifications) {
        const [{ data: attention, error: attentionError }, { data: audit, error: auditError }] = await Promise.all([
          admin.from('dti_notification_attention_queue')
            .select('id,order_id,source_event_id,notification_key,delivery_status,attempt_count,created_at,uncertain_at,last_error_code')
            .in('delivery_status', ['uncertain', 'failed']).order('created_at', { ascending: false }).limit(100),
          admin.from('dti_notification_reconciliation_audit')
            .select('id,outbox_id,actor_user_id,previous_status,decision,resulting_status,evidence_source,evidence_digest,attempt_count_before,resolved_at')
            .order('resolved_at', { ascending: false }).limit(100),
        ])
        if (attentionError || auditError) return reply(request, { error: 'notification_reconciliation_unavailable' }, 503)
        notifications = await Promise.all((attention ?? []).map(async (item) => ({
          ...item,
          providerCorrelationTag: await brevoIdempotencyUuid(dtiNotificationIdempotencyKey(item.source_event_id, item.notification_key)),
        })))
        notificationAudit = audit ?? []
      }
      if (!canViewOrders) return reply(request, { permissions, orders, notifications, notificationAudit })
      const orderIds = (orders ?? []).map((order) => order.id)
      const { data: artworkFiles, error: artworkError } = orderIds.length
        ? await admin.from('dti_artwork_files').select('id,order_id').in('order_id', orderIds)
        : { data: [], error: null }
      if (artworkError) throw artworkError
      const fileIds = (artworkFiles ?? []).map((file) => file.id)
      const { data: versions, error: versionsError } = fileIds.length
        ? await admin.from('dti_artwork_versions').select('id,artwork_file_id,version_number,original_file_name,format,file_size_bytes,validation_status,validation_summary,client_accepted_at,uploaded_at').in('artwork_file_id', fileIds).order('version_number', { ascending: false })
        : { data: [], error: null }
      if (versionsError) throw versionsError
      const versionIds = (versions ?? []).map((version) => version.id)
      const { data: reviews, error: reviewsError } = versionIds.length
        ? await admin.from('dti_artwork_reviews').select('artwork_version_id,decision,summary,reviewer_user_id,created_at').in('artwork_version_id', versionIds).order('created_at', { ascending: false })
        : { data: [], error: null }
      if (reviewsError) throw reviewsError
      const { data: events, error: eventsError } = orderIds.length
        ? await admin.from('dti_order_events').select('order_id,event_type,actor_user_id,actor_kind,details,created_at').in('order_id', orderIds).order('created_at', { ascending: false }).limit(500)
        : { data: [], error: null }
      if (eventsError) throw eventsError
      const fileByOrder = new Map((artworkFiles ?? []).map((file) => [file.order_id, file.id]))
      const latestVersionByFile = new Map<string, NonNullable<typeof versions>[number]>()
      for (const version of versions ?? []) if (!latestVersionByFile.has(version.artwork_file_id)) latestVersionByFile.set(version.artwork_file_id, version)
      const latestReviewByVersion = new Map<string, NonNullable<typeof reviews>[number]>()
      for (const review of reviews ?? []) if (!latestReviewByVersion.has(review.artwork_version_id)) latestReviewByVersion.set(review.artwork_version_id, review)
      return reply(request, {
        permissions,
        notifications,
        notificationAudit,
        orders: (orders ?? []).map((order) => {
          const version = latestVersionByFile.get(fileByOrder.get(order.id) ?? '')
          return {
            ...order,
            latestArtwork: version ? { ...version, latestReview: latestReviewByVersion.get(version.id) ?? null } : null,
            events: (events ?? []).filter((event) => event.order_id === order.id).slice(0, 8),
          }
        }),
      })
    }
    if (body.action === 'reconcile_notification') {
      if (!permissions.includes('manage_notifications')) return reply(request, { error: 'insufficient_staff_permission' }, 403)
      const outboxId = typeof body.outboxId === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.outboxId)
        ? body.outboxId : null
      const expectedStatus = body.expectedStatus
      const decision = body.decision
      const evidenceSource = body.evidenceSource
      const evidenceDigest = body.evidenceDigest
      const operationKey = request.headers.get('idempotency-key')
      if (!outboxId || !operationKey) return reply(request, { error: 'invalid_resolution' }, 400)
      const candidate = { decision, evidenceSource, evidenceDigest, idempotencyKey: operationKey }
      const validation = validateDtiNotificationResolution(candidate, {
        hasPermission: true,
        currentStatus: expectedStatus,
        attemptCount: Number(body.attemptCount),
      })
      if (!validation.ok) return reply(request, { error: validation.code }, 400)
      const { data, error: resolutionError } = await admin.rpc('dti_resolve_customer_notification', {
        p_outbox_id: outboxId,
        p_actor_user_id: user.id,
        p_expected_status: expectedStatus,
        p_decision: decision,
        p_evidence_source: evidenceSource,
        p_evidence_digest: evidenceDigest || null,
        p_operation_key: operationKey,
      })
      if (resolutionError) {
        const code = String(resolutionError.message ?? '').split(/\s/)[0]
        const allowed = new Set(['insufficient_staff_permission', 'notification_not_found', 'notification_state_conflict', 'invalid_resolution', 'invalid_evidence', 'evidence_required', 'retry_limit_reached', 'idempotency_key_conflict'])
        return reply(request, { error: allowed.has(code) ? code : 'notification_reconciliation_unavailable' }, code === 'notification_not_found' ? 404 : 409)
      }
      return reply(request, { resolution: data })
    }
    if (body.action === 'artwork_download') {
      if (!permissions.includes('review_artwork') || typeof body.versionId !== 'string' || !/^[0-9a-f-]{36}$/i.test(body.versionId)) {
        return reply(request, { error: 'insufficient_staff_permission' }, 403)
      }
      const { data: version, error: versionError } = await admin.from('dti_artwork_versions')
        .select('storage_path,format,original_file_name').eq('id', body.versionId).maybeSingle()
      if (versionError) throw versionError
      if (!version) return reply(request, { error: 'artwork_not_found' }, 404)
      const { data: signed, error: signedError } = await admin.storage.from('dti-artwork').createSignedUrl(version.storage_path, 120, { download: version.original_file_name })
      if (signedError) throw signedError
      return reply(request, { url: signed.signedUrl, format: version.format, fileName: version.original_file_name, expiresInSeconds: 120 })
    }
    const idempotencyKey = request.headers.get('idempotency-key')
    if (!idempotencyKey || !/^[A-Za-z0-9_-]{16,100}$/.test(idempotencyKey)) return reply(request, { error: 'idempotency_key_required' }, 400)

    if (body.action === 'cleanup_qa_synthetic_artwork') {
      if (!permissions.includes('manage_quotes')) return reply(request, { error: 'insufficient_staff_permission' }, 403)
      const orderId = body.orderId
      if (typeof orderId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(orderId)) {
        return reply(request, { error: 'invalid_cleanup_request' }, 400)
      }

      const { data: order, error: orderError } = await admin.from('dti_orders')
        .select('id,idempotency_key,customer_email,owner_id,adaptation_requested,status,payment_status')
        .eq('id', orderId).maybeSingle()
      if (orderError) return reply(request, { error: 'cleanup_unavailable' }, 503)
      if (!order) return reply(request, { error: 'cleanup_order_not_found' }, 404)
      if (!order.owner_id) return reply(request, { error: 'cleanup_order_not_eligible' }, 409)

      const { data: ownerData, error: ownerError } = await admin.auth.admin.getUserById(order.owner_id)
      if (ownerError || !ownerData.user) return reply(request, { error: 'cleanup_order_not_eligible' }, 409)
      const { data: attempts, error: attemptsError } = await admin.from('dti_payment_attempts')
        .select('id').eq('order_id', orderId).limit(1)
      if (attemptsError) return reply(request, { error: 'cleanup_unavailable' }, 503)
      const { data: bucketData, error: bucketError } = await admin.storage.getBucket('dti-artwork')
      if (bucketError || !bucketData) return reply(request, { error: 'cleanup_unavailable' }, 503)
      const { data: artworkFiles, error: filesError } = await admin.from('dti_artwork_files')
        .select('id,order_id').eq('order_id', orderId)
      if (filesError) return reply(request, { error: 'cleanup_unavailable' }, 503)
      const fileIds = (artworkFiles ?? []).map((file) => file.id)
      const { data: artworkVersions, error: versionsError } = fileIds.length
        ? await admin.from('dti_artwork_versions').select('artwork_file_id,bucket_id,storage_path').in('artwork_file_id', fileIds)
        : { data: [], error: null }
      if (versionsError) return reply(request, { error: 'cleanup_unavailable' }, 503)

      const validated = validateDtiQaArtworkCleanup({
        projectUrl: url,
        orderId,
        confirmation: body.confirmation,
        order,
        owner: ownerData.user,
        paymentAttempts: attempts ?? [],
        bucket: bucketData,
        artworkFiles: artworkFiles ?? [],
        artworkVersions: artworkVersions ?? [],
      })
      if (!validated.ok) return reply(request, { error: 'cleanup_order_not_eligible' }, 409)
      if (validated.paths.length === 0) return reply(request, { orderId, objectsRemoved: 0 })
      const { data: removed, error: removeError } = await admin.storage.from('dti-artwork').remove(validated.paths)
      if (removeError) {
        console.error('dti-qa-artwork-cleanup failed')
        return reply(request, { error: 'cleanup_failed' }, 502)
      }
      return reply(request, { orderId, objectsRemoved: Array.isArray(removed) ? removed.length : 0 })
    }

    if (body.action === 'review_artwork') {
      if (typeof body.versionId !== 'string' || !['approved', 'rejected', 'revision_requested'].includes(body.decision) || typeof body.summary !== 'string' || body.summary.trim().length < 3 || body.summary.length > 2000 || !Array.isArray(body.checklist) || body.checklist.length > 100) return reply(request, { error: 'invalid_review_request' }, 400)
      const { data, error } = await admin.rpc('dti_record_artwork_review', {
        p_version_id: body.versionId, p_reviewer_user_id: user.id, p_decision: body.decision,
        p_summary: body.summary.trim(), p_checklist: body.checklist, p_idempotency_key: idempotencyKey,
      })
      if (error) return reply(request, { error: 'review_rejected' }, 409)
      return reply(request, { recorded: data === true, versionId: body.versionId, decision: body.decision })
    }

    if (body.action === 'release_production') {
      if (typeof body.orderId !== 'string' || !/^[0-9a-f-]{36}$/i.test(body.orderId)) return reply(request, { error: 'invalid_order' }, 400)
      const { data, error } = await admin.rpc('dti_release_order_to_production', {
        p_order_id: body.orderId, p_staff_user_id: user.id, p_idempotency_key: idempotencyKey,
      })
      if (error) return reply(request, { error: 'production_release_rejected' }, 409)
      return reply(request, { released: data === true, orderId: body.orderId })
    }
    if (body.action === 'update_production_status') {
      const statuses = ['in_production', 'quality_control', 'rework_required', 'preparing_dispatch', 'ready_for_dispatch', 'dispatched', 'ready_for_pickup', 'picked_up']
      if (typeof body.orderId !== 'string' || !/^[0-9a-f-]{36}$/i.test(body.orderId)
        || typeof body.status !== 'string' || !statuses.includes(body.status)
        || typeof body.summary !== 'string' || body.summary.trim().length < 5 || body.summary.length > 500
        || (body.trackingReference !== undefined && body.trackingReference !== null && typeof body.trackingReference !== 'string')) {
        return reply(request, { error: 'invalid_production_status_request' }, 400)
      }
      const trackingReference = typeof body.trackingReference === 'string' ? body.trackingReference.trim() : null
      if (body.status === 'dispatched' && (!trackingReference || trackingReference.length < 4 || trackingReference.length > 120)
        || body.status !== 'dispatched' && trackingReference !== null) {
        return reply(request, { error: 'invalid_tracking_reference' }, 400)
      }
      const { data, error } = await admin.rpc('dti_update_production_status', {
        p_order_id: body.orderId,
        p_staff_user_id: user.id,
        p_next_status: body.status,
        p_summary: body.summary.trim(),
        p_tracking_reference: trackingReference,
        p_idempotency_key: idempotencyKey,
      })
      if (error) return reply(request, { error: 'production_status_update_rejected' }, 409)
      return reply(request, { updated: data === true, orderId: body.orderId, status: body.status })
    }
    if (body.action === 'confirm_lead_time') {
      if (typeof body.orderId !== 'string' || !/^[0-9a-f-]{36}$/i.test(body.orderId) || typeof body.summary !== 'string' || body.summary.trim().length < 5 || body.summary.length > 500) return reply(request, { error: 'invalid_lead_time_confirmation' }, 400)
      const { data, error } = await admin.rpc('dti_confirm_lead_time', {
        p_order_id: body.orderId, p_staff_user_id: user.id, p_summary: body.summary.trim(),
      })
      if (error) return reply(request, { error: 'lead_time_confirmation_rejected' }, 409)
      return reply(request, { confirmed: data === true, orderId: body.orderId, summary: body.summary.trim() })
    }
    return reply(request, { error: 'unknown_action' }, 400)
  } catch (error) {
    console.error('dti-staff-operations failure', error instanceof Error ? error.message : 'unknown')
    return reply(request, { error: 'staff_operation_failed' }, 500)
  }
})
