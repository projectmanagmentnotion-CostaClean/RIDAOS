/** Hash provider evidence locally so raw message identifiers never reach the app API or database. */
export async function hashDtiNotificationEvidence(reference) {
  const value = typeof reference === 'string' ? reference.trim() : ''
  if (!value || value.length > 300) throw new TypeError('Invalid notification evidence reference')
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)))
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}
