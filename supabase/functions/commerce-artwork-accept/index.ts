import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.95.0'
import { createCommerceArtworkAcceptanceHandler } from '../_shared/commerceArtworkAcceptanceHandler.mjs'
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

Deno.serve(createCommerceArtworkAcceptanceHandler({
  allowedOrigins: corsOrigins,
  acceptanceEnabled: Deno.env.get('COMMERCE_ARTWORK_ACCEPTANCE_ENABLED') === 'true',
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
  getOrder: async (orderId) => {
    if (!admin) throw new Error('database_unavailable')
    const { data, error } = await admin.from('commerce_orders')
      .select('id,owner_id,guest_token_hash,status,payment_status').eq('id', orderId).maybeSingle()
    if (error) throw new Error('database_unavailable')
    return data
  },
  getArtworkVersion: async (versionId) => {
    if (!admin) throw new Error('database_unavailable')
    const { data, error } = await admin.from('commerce_order_artwork_versions')
      .select('id,order_line_id,validation_status').eq('id', versionId).maybeSingle()
    if (error) throw new Error('database_unavailable')
    return data
  },
  getLine: async (lineId) => {
    if (!admin) throw new Error('database_unavailable')
    const { data, error } = await admin.from('commerce_order_lines')
      .select('id,order_id,status').eq('id', lineId).maybeSingle()
    if (error) throw new Error('database_unavailable')
    return data
  },
  getAcceptanceByVersion: async (versionId) => {
    if (!admin) throw new Error('database_unavailable')
    const { data, error } = await admin.from('commerce_order_artwork_acceptances')
      .select('artwork_version_id,idempotency_key,accepted_at').eq('artwork_version_id', versionId).maybeSingle()
    if (error) throw new Error('database_unavailable')
    return data
  },
  getAcceptanceByIdempotencyKey: async (idempotencyKey) => {
    if (!admin) throw new Error('database_unavailable')
    const { data, error } = await admin.from('commerce_order_artwork_acceptances')
      .select('artwork_version_id,idempotency_key,accepted_at').eq('idempotency_key', idempotencyKey).maybeSingle()
    if (error) throw new Error('database_unavailable')
    return data
  },
  createAcceptance: async (input) => {
    if (!admin) throw new Error('database_unavailable')
    const { data, error } = await admin.from('commerce_order_artwork_acceptances').insert({
      artwork_version_id: input.versionId,
      idempotency_key: input.idempotencyKey,
      acceptance_statement_version: input.acceptanceStatementVersion,
      accepted_by: input.acceptedBy,
      actor_kind: input.actorKind,
    }).select('artwork_version_id,idempotency_key,accepted_at').single()
    if (error) throw error
    return data
  },
}))
