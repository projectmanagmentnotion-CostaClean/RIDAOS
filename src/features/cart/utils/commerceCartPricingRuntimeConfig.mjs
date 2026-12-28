const COMMERCE_QA_PROJECT_HOST = 'uzldkpnenmfjfwqfkhre.supabase.co'

/** This branch's optional browser preflight may target only the dedicated DTI QA project or local Supabase. */
export function isAllowedCommercePricingRuntimeUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return false
  try {
    const parsed = new URL(value)
    const local = parsed.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(parsed.hostname)
    const qa = parsed.protocol === 'https:' && parsed.hostname === COMMERCE_QA_PROJECT_HOST
    return (local || qa) && !parsed.username && !parsed.password && !parsed.search && !parsed.hash && ['', '/'].includes(parsed.pathname)
  } catch {
    return false
  }
}
