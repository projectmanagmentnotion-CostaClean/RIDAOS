export type DtiGuestOrderAccess = { orderId: string; token: string; itemId: string }
export function restoreDtiGuestOrderAccess(raw: string | null, cartItemId?: string): DtiGuestOrderAccess | null
