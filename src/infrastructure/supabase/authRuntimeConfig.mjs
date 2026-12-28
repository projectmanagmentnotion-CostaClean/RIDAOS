const QA_PROJECT_HOST = 'uzldkpnenmfjfwqfkhre.supabase.co'

export function isAllowedSupabaseRuntimeUrl(value) {
  if (typeof value !== 'string' || value.trim() !== value || !value) return false
  try {
    const url = new URL(value)
    const local = url.protocol === 'http:'
      && ['localhost', '127.0.0.1'].includes(url.hostname)
      && url.port === '54321'
    const qa = url.protocol === 'https:' && url.hostname === QA_PROJECT_HOST
    return (local || qa)
      && !url.username
      && !url.password
      && !url.search
      && !url.hash
      && ['', '/'].includes(url.pathname)
  } catch {
    return false
  }
}

function decodeJwtPayload(token) {
  try {
    const payload = token.split('.')[1]
    if (!payload) return null
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/')
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=')
    return JSON.parse(atob(padded))
  } catch {
    return null
  }
}

export function isPublicSupabaseKey(value) {
  if (typeof value !== 'string' || !value.trim() || value !== value.trim()) return false
  if (value.startsWith('sb_secret_')) return false
  if (value.startsWith('sb_publishable_')) return true
  const payload = decodeJwtPayload(value)
  return payload?.role === 'anon'
}
