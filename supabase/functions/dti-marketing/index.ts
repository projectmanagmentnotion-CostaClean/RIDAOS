import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.95.0'
import { dtiCorsHeaders, dtiCorsOriginsForProject, sha256Hex } from '../_shared/dtiCommerce.mjs'
import { DTI_MARKETING_NOTICE_TEXT, DTI_MARKETING_NOTICE_VERSION, isDtiMarketingConsentCaptureEnabled, verifyDtiMarketingUnsubscribeToken } from '../_shared/dtiMarketing.mjs'

const cors = (request: Request) => dtiCorsHeaders(
  request,
  dtiCorsOriginsForProject(Deno.env.get('DTI_ALLOWED_ORIGIN') ?? '', Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('DTI_ALLOWED_ORIGIN_EXTRA') ?? ''),
  'authorization, apikey, content-type, x-dti-order-token',
  'POST, OPTIONS',
)
const reply = (request: Request, body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...Object.fromEntries(cors(request)), 'content-type': 'application/json', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' },
})
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response(null, {
    status: request.headers.get('origin') && !cors(request).has('access-control-allow-origin') ? 403 : 200,
    headers: cors(request),
  })
  if (request.method !== 'POST') return reply(request, { error: 'method_not_allowed' }, 405)
  try {
    const url = Deno.env.get('SUPABASE_URL')
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    if (!url || !serviceKey) return reply(request, { error: 'service_unavailable' }, 503)
    const body = await request.json()
    if (!body || typeof body !== 'object' || Array.isArray(body)) return reply(request, { error: 'invalid_request' }, 400)
    const admin = createClient(url, serviceKey, { auth: { persistSession: false } })

    if (body.action === 'subscribe') {
      if (!isDtiMarketingConsentCaptureEnabled(Deno.env.get('DTI_MARKETING_CONSENT_ENABLED'))) return reply(request, { error: 'consent_capture_disabled' }, 503)
      if (body.consent !== true || typeof body.orderId !== 'string' || !UUID.test(body.orderId)) return reply(request, { error: 'explicit_consent_required' }, 400)
      const authorization = request.headers.get('authorization')
      const authClient = authorization
        ? createClient(url, Deno.env.get('SUPABASE_ANON_KEY') ?? '', { global: { headers: { Authorization: authorization } } })
        : null
      const { data: authData } = authClient ? await authClient.auth.getUser() : { data: { user: null } }
      if (authorization && !authData.user) return reply(request, { error: 'invalid_authentication' }, 401)
      const { data: order, error: orderError } = await admin.from('dti_orders')
        .select('id,owner_id,guest_access_token_hash,customer_email').eq('id', body.orderId).maybeSingle()
      if (orderError) throw orderError
      if (!order) return reply(request, { error: 'order_not_found' }, 404)
      let allowed = Boolean(authData.user && order.owner_id === authData.user.id)
      const guestToken = request.headers.get('x-dti-order-token')
      if (order.owner_id === null && guestToken) allowed = (await sha256Hex(guestToken)) === order.guest_access_token_hash
      if (!allowed) return reply(request, { error: 'forbidden' }, 403)

      const noticeSha256 = await sha256Hex(DTI_MARKETING_NOTICE_TEXT)
      const { data, error } = await admin.rpc('dti_record_marketing_consent', {
        p_order_id: body.orderId,
        p_notice_version: DTI_MARKETING_NOTICE_VERSION,
        p_notice_text: DTI_MARKETING_NOTICE_TEXT,
        p_notice_sha256: noticeSha256,
      })
      if (error) {
        console.error('dti-marketing consent storage unavailable')
        return reply(request, { error: 'consent_storage_unavailable' }, 503)
      }
      return reply(request, { ok: true, replayed: data?.replayed === true, status: data?.status ?? 'subscribed' })
    }

    if (body.action === 'unsubscribe') {
      if (body.confirmed !== true || typeof body.token !== 'string') return reply(request, { error: 'explicit_confirmation_required' }, 400)
      const unsubscribeSecret = Deno.env.get('DTI_MARKETING_UNSUBSCRIBE_SECRET')
      const contactId = await verifyDtiMarketingUnsubscribeToken(unsubscribeSecret ?? '', body.token)
      if (!contactId) return reply(request, { error: 'invalid_link' }, 400)
      const { data, error } = await admin.rpc('dti_unsubscribe_marketing_contact', { p_contact_id: contactId })
      if (error) {
        console.error('dti-marketing unsubscribe storage unavailable')
        return reply(request, { error: 'unsubscribe_unavailable' }, 503)
      }
      return reply(request, { ok: true, changed: data?.changed === true })
    }

    return reply(request, { error: 'unsupported_action' }, 400)
  } catch {
    console.error('dti-marketing request failed')
    return reply(request, { error: 'marketing_operation_failed' }, 400)
  }
})
