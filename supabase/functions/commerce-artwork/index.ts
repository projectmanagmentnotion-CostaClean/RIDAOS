import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.95.0'
import { createCommerceArtworkUploadHandler } from '../_shared/commerceArtworkUploadHandler.mjs'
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

Deno.serve(createCommerceArtworkUploadHandler({
  allowedOrigins: corsOrigins,
  uploadEnabled: Deno.env.get('COMMERCE_ARTWORK_UPLOAD_ENABLED') === 'true',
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
    if (!admin) throw new Error('storage_unavailable')
    const { data, error } = await admin.from('commerce_orders')
      .select('id,owner_id,guest_token_hash,status,payment_status').eq('id', orderId).maybeSingle()
    if (error) throw new Error('storage_unavailable')
    return data
  },
  getLine: async (orderId, lineKey) => {
    if (!admin) throw new Error('storage_unavailable')
    const { data, error } = await admin.from('commerce_order_lines')
      .select('id,order_id,line_key,status').eq('order_id', orderId).eq('line_key', lineKey).maybeSingle()
    if (error) throw new Error('storage_unavailable')
    return data
  },
  getExistingVersion: async (lineId, idempotencyKey) => {
    if (!admin) throw new Error('storage_unavailable')
    const { data, error } = await admin.from('commerce_order_artwork_versions')
      .select('id,version_number,sha256_hex,validation_status')
      .eq('order_line_id', lineId).eq('upload_idempotency_key', idempotencyKey).maybeSingle()
    if (error) throw new Error('storage_unavailable')
    return data
  },
  getLatestVersionNumber: async (lineId) => {
    if (!admin) throw new Error('storage_unavailable')
    const { data, error } = await admin.from('commerce_order_artwork_versions')
      .select('version_number').eq('order_line_id', lineId).order('version_number', { ascending: false }).limit(1).maybeSingle()
    if (error) throw new Error('storage_unavailable')
    return data?.version_number ?? null
  },
  uploadPrivateFile: async ({ storagePath, bytes, contentType }) => {
    if (!admin) throw new Error('storage_unavailable')
    const { error } = await admin.storage.from('dti-artwork').upload(storagePath, bytes, {
      contentType,
      // The deterministic path is an idempotency guard. Never overwrite an
      // object that another concurrent request may already have committed.
      upsert: false,
    })
    if (error) throw new Error('storage_unavailable')
  },
  createVersion: async (input) => {
    if (!admin) throw new Error('storage_unavailable')
    const { data, error } = await admin.from('commerce_order_artwork_versions').insert({
      order_line_id: input.lineId,
      upload_idempotency_key: input.idempotencyKey,
      version_number: input.versionNumber,
      bucket_id: 'dti-artwork',
      storage_path: input.storagePath,
      original_file_name: input.fileName,
      format: input.format,
      mime_type: input.mimeType,
      file_size_bytes: input.fileSizeBytes,
      sha256_hex: input.sha256Hex,
      validation_status: input.validationStatus,
      validation_summary: input.validationSummary,
      uploaded_by: input.uploadedBy,
      uploaded_at: new Date().toISOString(),
    }).select('id,version_number,validation_status').single()
    if (error) {
      const failure = new Error('storage_unavailable')
      if (error.code === '23505') Object.assign(failure, { code: '23505' })
      throw failure
    }
    return { id: data.id, versionNumber: data.version_number, validationStatus: data.validation_status }
  },
  createEvent: async (input) => {
    if (!admin) throw new Error('storage_unavailable')
    const { error } = await admin.from('commerce_order_artwork_events').insert({
      artwork_version_id: input.versionId,
      event_type: 'upload_validated',
      actor_user_id: input.actorUserId,
      actor_kind: input.actorKind,
      idempotency_key: input.idempotencyKey,
      details: input.details,
    })
    if (error) throw new Error('storage_unavailable')
  },
  deleteVersion: async (versionId) => {
    if (!admin) throw new Error('storage_unavailable')
    const { error } = await admin.from('commerce_order_artwork_versions').delete().eq('id', versionId)
    if (error) throw new Error('storage_unavailable')
  },
  deletePrivateFile: async (storagePath) => {
    if (!admin) throw new Error('storage_unavailable')
    const { error } = await admin.storage.from('dti-artwork').remove([storagePath])
    if (error) throw new Error('storage_unavailable')
  },
  setReviewRequired: async ({ orderId, lineId }) => {
    if (!admin) throw new Error('storage_unavailable')
    const { error: lineError } = await admin.from('commerce_order_lines').update({ status: 'awaiting_review' })
      .eq('id', lineId).eq('order_id', orderId).in('status', ['awaiting_artwork', 'awaiting_review'])
    if (lineError) throw new Error('storage_unavailable')
    const { error: orderError } = await admin.from('commerce_orders').update({ status: 'awaiting_review', updated_at: new Date().toISOString() })
      .eq('id', orderId).in('status', ['awaiting_artwork', 'awaiting_review'])
    if (orderError) throw new Error('storage_unavailable')
  },
}))
