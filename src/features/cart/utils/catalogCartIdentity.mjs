let fallbackSequence = 0

/**
 * Creates a local cart identifier. The UUID is an identifier only; it is not
 * a credential and must never be treated as proof of artwork ownership.
 */
export function createCatalogCartId(category, cryptoApi = globalThis.crypto) {
  const safeCategory = /^[a-z][a-z0-9-]{0,40}$/i.test(category) ? category : 'item'
  const uuid = typeof cryptoApi?.randomUUID === 'function'
    ? cryptoApi.randomUUID()
    : `${Date.now().toString(36)}-${(++fallbackSequence).toString(36)}-${Math.random().toString(36).slice(2, 10)}`

  return `${safeCategory}-${uuid}`
}
