/** Validate a requested coupon against the existing catalog and pricing resolver. */
export function resolveCouponApplication({ code, subtotal, coupons, resolveCoupon }) {
  const normalizedCode = typeof code === 'string' ? code.trim().toUpperCase() : ''
  if (!normalizedCode) return { status: 'clear' }

  const configuredCoupon = Array.isArray(coupons)
    ? coupons.find((coupon) => coupon.code === normalizedCode)
    : null
  if (!configuredCoupon) return { status: 'invalid' }

  if (Number.isFinite(configuredCoupon.minSubtotal) && subtotal < configuredCoupon.minSubtotal) {
    return { status: 'minimum', code: normalizedCode, minSubtotal: configuredCoupon.minSubtotal }
  }

  const resolved = resolveCoupon(normalizedCode, subtotal)
  if (!resolved?.coupon) return { status: 'unavailable', code: normalizedCode }

  return {
    status: 'applied',
    code: normalizedCode,
    label: resolved.coupon.label,
    discount: resolved.discount,
  }
}

