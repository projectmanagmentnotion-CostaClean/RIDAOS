export function restoreDtiGuestOrderAccess(raw, cartItemId) {
  if (!raw) return null
  try {
    const access = JSON.parse(raw)
    if (!access || typeof access.orderId !== 'string' || !/^[0-9a-f-]{36}$/i.test(access.orderId)
      || typeof access.token !== 'string' || access.token.length < 32
      || typeof access.itemId !== 'string' || !access.itemId) return null
    if (cartItemId && access.itemId !== cartItemId) return null
    return { orderId: access.orderId, token: access.token, itemId: access.itemId }
  } catch {
    return null
  }
}
