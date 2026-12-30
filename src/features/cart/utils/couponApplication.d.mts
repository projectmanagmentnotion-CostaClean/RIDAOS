export type CouponApplicationRule = {
  code: string
  label: string
  minSubtotal?: number
}

export type CouponApplicationOutcome =
  | { status: 'clear' }
  | { status: 'invalid' }
  | { status: 'minimum'; code: string; minSubtotal: number }
  | { status: 'unavailable'; code: string }
  | { status: 'applied'; code: string; label: string; discount: number }

export function resolveCouponApplication(input: {
  code: string
  subtotal: number
  coupons: CouponApplicationRule[]
  resolveCoupon: (code: string, subtotal: number) => { coupon: CouponApplicationRule | null; discount: number }
}): CouponApplicationOutcome

