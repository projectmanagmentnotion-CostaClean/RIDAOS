const packs = Object.freeze({
  100: 4500,
  200: 6500,
  300: 8000,
  500: 10000,
  1000: 18000,
  1500: 24000,
  2000: 28000,
})

export const STICKER_PACK_PRICES_CENTS = Object.freeze(packs)
const formatQuantity = (quantity) => quantity >= 1000
  ? `${Math.floor(quantity / 1000)}.${String(quantity % 1000).padStart(3, '0')}`
  : String(quantity)
const formatCurrency = (cents) => new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
}).format(cents / 100)
const formatUnitPrice = (cents, quantity) => new Intl.NumberFormat('es-ES', {
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
}).format(cents / 100 / quantity)
export const STICKER_PACK_OPTIONS = Object.freeze(Object.keys(packs).map((quantity) => Object.freeze({
  value: quantity,
  label: `${formatQuantity(Number(quantity))} unidades · ${formatCurrency(packs[quantity])} · ${formatUnitPrice(packs[quantity], Number(quantity))} €/ud aprox. IVA incl.`,
})))

const shapes = Object.freeze({ circle: 'Circular', square: 'Cuadrada', custom: 'Personalizada' })
const finishes = Object.freeze({ matte: 'Mate', gloss: 'Brillo' })
const invalid = (message) => ({
  currency: 'EUR',
  breakdown: [],
  warnings: [message],
  canAddToCart: false,
  quoteRequired: false,
  subtotal: 0,
  total: 0,
  totalCents: 0,
  vatIncluded: true,
  pricingLabel: 'A consultar',
  validationMessage: message,
})

function parseCentimeters(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return null
  const normalized = String(value).trim().replace(',', '.')
  if (!/^(?:\d+)(?:\.\d{1,2})?$/.test(normalized)) return null
  const number = Number(normalized)
  return Number.isFinite(number) && number > 0 && number <= 8 ? number : null
}

/** Canonical price validator shared by the client estimate and Edge Function. */
export function calculateStickerPricing(config = {}, productId = 'pegatina-sin-laminar') {
  if (productId !== 'pegatina-sin-laminar') return invalid('No se reconoce la variante de Sticker Lab.')
  const quantity = Number(config.quantity)
  const totalCents = STICKER_PACK_PRICES_CENTS[quantity]
  if (!Number.isSafeInteger(quantity) || !totalCents) return invalid('Elige un pack de 100, 200, 300, 500, 1.000, 1.500 o 2.000 unidades.')

  const shape = config.shape
  if (!Object.hasOwn(shapes, shape)) return invalid('Elige forma circular, cuadrada o personalizada.')
  const finish = config.finish
  if (!Object.hasOwn(finishes, finish)) return invalid('Elige acabado mate o brillo, sin laminar.')

  const widthCm = parseCentimeters(config.widthCm)
  const heightCm = parseCentimeters(config.heightCm)
  if (widthCm === null || heightCm === null) return invalid('Indica ancho y alto mayores de 0 y de hasta 8 cm.')
  if (shape !== 'custom' && Math.abs(widthCm - heightCm) > 0.001) {
    return invalid('Las pegatinas circulares y cuadradas deben tener el mismo ancho y alto.')
  }

  const extraDesigns = Number(config.additionalDesigns ?? 0)
  if (!Number.isSafeInteger(extraDesigns) || extraDesigns < 0 || extraDesigns > 100) return invalid('La cantidad de diseños adicionales no es válida.')
  const adaptationRequested = config.adaptation === 'requested' || config.adaptationRequested === true
  const quoteRequired = extraDesigns > 0 || adaptationRequested
  const quoteReasons = [
    ...(extraDesigns > 0 ? ['Los diseños adicionales requieren presupuesto.'] : []),
    ...(adaptationRequested ? ['La adaptación gráfica cuesta 35 €/hora + IVA y requiere aceptar el presupuesto antes del pago.'] : []),
  ]
  const unitPrice = Math.round((totalCents / 100 / quantity) * 1000) / 1000
  const breakdown = [
    `Pack: ${formatQuantity(quantity)} unidades`,
    `Total del pack: ${formatCurrency(totalCents)} IVA incluido`,
    `Precio por unidad: ${formatUnitPrice(totalCents, quantity)} € aprox.`,
    'Vinilo adhesivo blanco · uso interior',
    `${shapes[shape]} · ${widthCm} × ${heightCm} cm`,
    `Acabado ${finishes[finish]} sin laminar · sin suplemento`,
    'Un diseño incluido · pegatinas individuales',
  ]

  return {
    currency: 'EUR',
    breakdown,
    warnings: quoteReasons,
    canAddToCart: !quoteRequired,
    quoteRequired,
    subtotal: totalCents / 100,
    total: totalCents / 100,
    totalCents,
    unitPrice,
    unitLabel: 'ud',
    vatIncluded: true,
    pricingPresentation: 'sticker-fixed-pack',
    pricingLabel: formatCurrency(totalCents),
    ...(quoteRequired ? { validationMessage: 'Solicita y acepta un presupuesto antes de pasar al pago.' } : {}),
  }
}
