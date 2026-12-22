const FALLBACK_SESSION_SECONDS = 3600

export function withWebQaSessionExpiry(session, nowSeconds = Math.floor(Date.now() / 1000)) {
  if (!session || typeof session !== 'object' || Array.isArray(session)) return null

  const absoluteExpiry = Number(session.expires_at)
  if (Number.isFinite(absoluteExpiry) && absoluteExpiry > 0) {
    return { ...session, expires_at: absoluteExpiry }
  }

  const relativeExpiry = Number(session.expires_in)
  const lifetime = Number.isFinite(relativeExpiry) && relativeExpiry > 0
    ? relativeExpiry
    : FALLBACK_SESSION_SECONDS

  return { ...session, expires_at: nowSeconds + lifetime }
}
