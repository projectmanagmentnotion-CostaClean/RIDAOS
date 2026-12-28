const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export function canOpenCustomerDtiOrder(sourceOrderRef, sessionOrderId) {
  return typeof sourceOrderRef === 'string'
    && typeof sessionOrderId === 'string'
    && UUID_PATTERN.test(sourceOrderRef)
    && UUID_PATTERN.test(sessionOrderId)
    && sourceOrderRef === sessionOrderId
}
