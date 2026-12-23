export function getRepeatableDtiMeters(order) {
  if (!order || typeof order !== 'object') return null
  const meters = Number(order.meters)
  return Number.isFinite(meters) && meters >= 1 ? meters : null
}
