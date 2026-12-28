/** Capture the immutable store values that define the cart submitted by checkout. */
export function createCartSubmissionSnapshot(state) {
  if (!state || !Array.isArray(state.items)) throw new TypeError('Checkout cart state is required')
  return Object.freeze({
    items: state.items,
    shippingMethod: state.shippingMethod,
    couponCode: state.couponCode,
  })
}

export function isCartSubmissionSnapshotCurrent(snapshot, state) {
  return Boolean(snapshot && state)
    && snapshot.items === state.items
    && snapshot.shippingMethod === state.shippingMethod
    && snapshot.couponCode === state.couponCode
}
