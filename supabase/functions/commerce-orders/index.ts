import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.95.0'
import { createCommerceOrdersHandler } from '../_shared/commerceOrdersHandler.mjs'
import { dtiCorsOriginsForProject } from '../_shared/dtiCommerce.mjs'

const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? ''
const admin = supabaseUrl && serviceRoleKey
  ? createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } })
  : null
const corsOrigins = dtiCorsOriginsForProject(
  Deno.env.get('COMMERCE_ALLOWED_ORIGINS') ?? '',
  supabaseUrl,
  Deno.env.get('COMMERCE_ALLOWED_ORIGINS_EXTRA') ?? '',
)

Deno.serve(createCommerceOrdersHandler({
  allowedOrigins: corsOrigins,
  orderCreationEnabled: Deno.env.get('COMMERCE_ORDER_CREATION_ENABLED') === 'true',
  termsVersion: Deno.env.get('COMMERCE_CHECKOUT_TERMS_VERSION') ?? '',
  privacyNoticeVersion: Deno.env.get('COMMERCE_PRIVACY_NOTICE_VERSION') ?? '',
  guestTokenSecret: Deno.env.get('COMMERCE_GUEST_TOKEN_SECRET') ?? '',
  getAuthenticatedUser: async (request) => {
    const authorization = request.headers.get('authorization')
    if (!authorization) return null
    if (!supabaseUrl || !anonKey) throw new Error('auth_unavailable')
    const authClient = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false },
      global: { headers: { Authorization: authorization } },
    })
    const { data, error } = await authClient.auth.getUser()
    if (error || !data.user) throw new Error('invalid_authentication')
    return data.user.id
  },
  createOrder: async ({ order, lines }) => {
    if (!admin) throw new Error('order_unavailable')
    const { data, error } = await admin.rpc('commerce_create_order', {
      p_order: {
        idempotencyKey: order.idempotencyKey,
        requestHash: order.requestHash,
        ownerId: order.ownerId,
        guestTokenHash: order.guestTokenHash,
        customer: order.customer,
        billing: order.billing,
        shippingMethod: order.shippingMethod,
        shippingAddress: order.shippingAddress,
        productSubtotalCents: order.productSubtotalCents,
        shippingCents: order.shippingCents,
        totalCents: order.totalCents,
        termsVersion: order.termsVersion,
        privacyNoticeVersion: order.privacyNoticeVersion,
        legalAcceptedAt: order.legalAcceptedAt,
      },
      p_lines: lines,
    })
    if (error) {
      if (error.message === 'idempotency_conflict') throw new Error('idempotency_conflict')
      throw new Error('order_persistence_failed')
    }
      return {
        orderId: data.orderId,
        status: data.status,
        idempotentReplay: data.idempotentReplay === true,
        totalCents: data.totalCents,
        currency: data.currency,
      }
  },
}))
