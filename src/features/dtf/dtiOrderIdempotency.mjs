export const DTI_QA_ORDER_IDEMPOTENCY_PREFIX = 'dti-qa-e2e-'

const DTI_QA_SUPABASE_HOST = 'uzldkpnenmfjfwqfkhre.supabase.co'

export function dtiOrderIdempotencyPrefix(supabaseUrl) {
  try {
    const url = new URL(supabaseUrl)
    return url.protocol === 'https:' && url.hostname === DTI_QA_SUPABASE_HOST
      ? DTI_QA_ORDER_IDEMPOTENCY_PREFIX
      : ''
  } catch {
    return ''
  }
}
