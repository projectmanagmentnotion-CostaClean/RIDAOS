import { isDtiInnuroCartItem } from './migrateLegacyDtiCart.mjs'

/** Returns the approved preparation estimate for a known production line. */
export function getCartLinePreparationNotice(item) {
  if (isDtiInnuroCartItem(item)) {
    const meters = Number(item.configuration?.meters)
    if (!Number.isFinite(meters) || meters <= 0) return null
    if (meters <= 5) return '48 horas laborables de preparación'
    if (meters <= 10) return '3 días laborables de preparación'
    return 'plazo de preparación bajo consulta'
  }

  if (item?.catalogEntryId === 'pegatina-sin-laminar') {
    return '48 horas laborables de preparación'
  }

  return null
}
