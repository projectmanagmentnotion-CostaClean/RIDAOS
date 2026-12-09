const QA_PROJECT_REF = 'uzldkpnenmfjfwqfkhre'
const RPC_NAME = 'consume_quote_submission_rate_limit'

/**
 * Creates a server-only, shared Supabase rate-limit consumer for Preview/QA.
 * It fails closed unless the endpoint is the verified QA project and a secret key exists.
 */
export function createSupabaseQuoteRateLimitConsumer({ env = process.env, fetchImpl = fetch } = {}) {
  if (env.VERCEL_ENV === 'production') return null

  const secretKey = String(env.QUOTE_RATE_LIMIT_SUPABASE_SECRET_KEY ?? '')
  let endpoint
  try {
    endpoint = new URL(String(env.QUOTE_RATE_LIMIT_SUPABASE_URL ?? ''))
  } catch {
    return null
  }
  if (
    endpoint.protocol !== 'https:'
    || endpoint.hostname !== `${QA_PROJECT_REF}.supabase.co`
    || endpoint.pathname !== '/'
    || !secretKey
  ) return null

  return async function consumeQuoteRateLimit({ key, windowMs, limit }) {
    if (
      !/^[0-9a-f]{64}$/i.test(String(key ?? ''))
      || !Number.isInteger(windowMs)
      || windowMs < 1_000
      || windowMs > 3_600_000
      || !Number.isInteger(limit)
      || limit < 1
      || limit > 100
    ) return false

    try {
      const response = await fetchImpl(`${endpoint.origin}/rest/v1/rpc/${RPC_NAME}`, {
        method: 'POST',
        headers: {
          apikey: secretKey,
          Authorization: `Bearer ${secretKey}`,
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store',
        },
        body: JSON.stringify({
          p_key: String(key),
          p_window_seconds: Math.ceil(windowMs / 1_000),
          p_limit: limit,
        }),
        signal: AbortSignal.timeout(2_500),
      })
      if (!response.ok) return false
      return (await response.json()) === true
    } catch {
      return false
    }
  }
}
