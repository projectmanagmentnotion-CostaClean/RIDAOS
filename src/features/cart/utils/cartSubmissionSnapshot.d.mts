export type CartSubmissionSnapshot = Readonly<{
  items: unknown[]
  shippingMethod: string
  couponCode: string
}>

export function createCartSubmissionSnapshot(state: {
  items: unknown[]
  shippingMethod: string
  couponCode: string
}): CartSubmissionSnapshot

export function isCartSubmissionSnapshotCurrent(snapshot: CartSubmissionSnapshot, state: {
  items: unknown[]
  shippingMethod: string
  couponCode: string
}): boolean
