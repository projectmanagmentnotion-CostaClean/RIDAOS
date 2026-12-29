import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.95.0'
import { createCommerceOrderStatusHandler } from '../_shared/commerceOrderStatusHandler.mjs'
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

Deno.serve(createCommerceOrderStatusHandler({
  allowedOrigins: corsOrigins,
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
  getOrder: async (orderId) => {
    if (!admin) throw new Error('database_unavailable')
    const { data, error } = await admin.from('commerce_orders')
      .select('id,owner_id,guest_token_hash,status,payment_status,currency_code,total_cents,shipping_method,shipping_cents,created_at')
      .eq('id', orderId).maybeSingle()
    if (error) throw new Error('database_unavailable')
    return data
  },
  getOrdersByOwner: async (ownerId, limit) => {
    if (!admin) throw new Error('database_unavailable')
    const { data, error } = await admin.from('commerce_orders')
      .select('id,owner_id,guest_token_hash,status,payment_status,currency_code,total_cents,shipping_method,shipping_cents,created_at')
      .eq('owner_id', ownerId).order('created_at', { ascending: false }).order('id', { ascending: false }).limit(limit)
    if (error) throw new Error('database_unavailable')
    return data ?? []
  },
  getLinesForOrders: async (orderIds) => {
    if (!admin) throw new Error('database_unavailable')
    const { data, error } = await admin.from('commerce_order_lines')
      .select('id,order_id,line_key,product_id,line_quantity,product_total_cents,preparation_working_days,status')
      .in('order_id', orderIds).order('created_at', { ascending: true })
    if (error) throw new Error('database_unavailable')
    return data ?? []
  },
  getArtworkVersionsForLines: async (lineIds, perLineLimit) => {
    if (!admin) throw new Error('database_unavailable')
    const groups = await Promise.all(lineIds.map(async (lineId) => {
      const { data, error } = await admin.from('commerce_order_artwork_versions')
        .select('id,order_line_id,version_number,format,validation_status,uploaded_at')
        .eq('order_line_id', lineId).order('version_number', { ascending: false }).limit(perLineLimit)
      if (error) throw new Error('database_unavailable')
      return data ?? []
    }))
    return groups.flat().sort((left, right) => left.order_line_id.localeCompare(right.order_line_id) || left.version_number - right.version_number)
  },
  getArtworkAcceptancesForVersions: async (versionIds) => {
    if (!admin) throw new Error('database_unavailable')
    const { data, error } = await admin.from('commerce_order_artwork_acceptances')
      .select('artwork_version_id,accepted_at').in('artwork_version_id', versionIds)
    if (error) throw new Error('database_unavailable')
    return data ?? []
  },
}))
