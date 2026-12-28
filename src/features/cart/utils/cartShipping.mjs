import { isDtiInnuroCartItem } from './migrateLegacyDtiCart.mjs'
import { getCartLinePreparationNotice } from './cartLinePreparationNotice.mjs'

const DTI_INNURO_SHIPPING_PRICE = 5
const STICKER_LAB_PRODUCT_ID = 'pegatina-sin-laminar'

export const SHIPPING_METHODS = [
  {
    id: 'pickup',
    label: 'Recogida en taller',
    description: "Sin coste. Recogida en Ridaos Print BCN, Carrer d'Aragó 423, Barcelona.",
    price: 0,
    eta: 'Aviso al finalizar produccion',
    vatIncluded: true,
  },
  {
    id: 'standard',
    label: 'Envio peninsula',
    description: 'Envío peninsular estándar.',
    price: 6.9,
    eta: '48-72h despues de producir',
  },
  {
    id: 'express',
    label: 'Envio prioritario',
    description: 'Da prioridad a la salida una vez el archivo este aprobado.',
    price: 14.9,
    eta: '24-48h despues de producir',
  },
]

export function hasDtiInnuro(items) {
  return items.some(isDtiInnuroCartItem)
}

function hasOtherProducts(items) {
  return items.some((item) => !isDtiInnuroCartItem(item))
}

function isDtiStickerBasket(items) {
  return hasDtiInnuro(items)
    && items.some((item) => item.catalogEntryId === STICKER_LAB_PRODUCT_ID)
    && items.every((item) => isDtiInnuroCartItem(item) || item.catalogEntryId === STICKER_LAB_PRODUCT_ID)
}

function getCombinedPreparationLabel(items) {
  const notices = items.map(getCartLinePreparationNotice)
  if (notices.some((notice) => !notice)) return 'preparación por confirmar'
  if (notices.some((notice) => notice.includes('bajo consulta'))) return 'plazo bajo consulta'
  if (notices.some((notice) => notice.includes('3 días'))) return 'hasta 3 días laborables'
  return '48 horas laborables'
}

export function getCartShippingMethods(items) {
  const hasStickerLab = items.some((item) => item.catalogEntryId === STICKER_LAB_PRODUCT_ID)
  if (hasStickerLab) {
    if (isDtiStickerBasket(items)) {
      const preparation = getCombinedPreparationLabel(items)
      return [
        {
          id: 'pickup',
          label: 'Recogida gratuita en Barcelona',
          description: "Recogida en Ridaos Print BCN, Carrer d'Aragó 423, 08013 Barcelona.",
          price: 0,
          eta: `Disponible cuando estén preparadas todas las líneas (${preparation}).`,
          vatIncluded: true,
          includedPrice: 0,
          taxablePrice: 0,
        },
        {
          id: 'standard',
          label: 'Envío peninsular conjunto',
          description: 'Un único porte para DTI Innuro y Sticker Lab: 5 € IVA incluido. El pedido se despacha cuando estén listas todas las líneas.',
          price: 5,
          eta: `Despacho tras preparar todas las líneas (${preparation}); transporte adicional.`,
          vatIncluded: true,
          includedPrice: 5,
          taxablePrice: 0,
        },
      ]
    }

    const isStickerOnly = items.every((item) => item.catalogEntryId === STICKER_LAB_PRODUCT_ID)
    if (!isStickerOnly) {
      return [{
        id: 'standard',
        label: 'Entrega mixta a confirmar',
        description: 'El transporte de una cesta con productos distintos requiere confirmación comercial.',
        price: 0,
        eta: 'A confirmar antes del pago',
        requiresQuote: true,
      }]
    }

    return [
      {
        id: 'pickup',
        label: 'Recogida gratuita en Barcelona',
        description: "Recogida gratuita en Ridaos Print BCN, Carrer d'Aragó 423, 08013 Barcelona.",
        price: 0,
        eta: '48 horas laborables de preparación; empieza según el corte de las 18:30 Europe/Madrid tras pago y validación técnica',
        vatIncluded: true,
        includedPrice: 0,
        taxablePrice: 0,
      },
      {
        id: 'standard',
        label: 'Envío peninsular',
        description: 'Envío peninsular: 5 € IVA incluido. El transporte se suma a la producción.',
        price: 5,
        eta: '48 horas laborables de preparación según corte 18:30 Europe/Madrid; transporte adicional',
        vatIncluded: true,
        includedPrice: 5,
        taxablePrice: 0,
      },
    ]
  }

  if (!hasDtiInnuro(items)) return SHIPPING_METHODS

  if (hasOtherProducts(items)) {
    return SHIPPING_METHODS.map((method) => {
      if (method.id === 'pickup') return method
      const dtiIncluded = DTI_INNURO_SHIPPING_PRICE
      const existingShipping = method.price

      return {
        ...method,
        description: `${method.label}: DTI Innuro ${dtiIncluded} € IVA incluido + tarifa del resto del catálogo (${existingShipping} € + IVA).`,
        price: dtiIncluded + existingShipping,
        includedPrice: dtiIncluded,
        taxablePrice: existingShipping,
      }
    })
  }

  return SHIPPING_METHODS
    .filter((method) => method.id !== 'express')
    .map((method) => method.id === 'standard'
      ? {
          ...method,
          description: 'Envío peninsular: 5 € IVA incluido. El transporte se suma al tiempo de preparación.',
          price: DTI_INNURO_SHIPPING_PRICE,
          eta: 'Plazo de transporte adicional',
          vatIncluded: true,
        }
      : method)
}

export function resolveCartShippingMethod(id, items = []) {
  const methods = getCartShippingMethods(items)
  const normalizedId = id === 'express' && hasDtiInnuro(items) && (!hasOtherProducts(items) || isDtiStickerBasket(items)) ? 'standard' : id
  return methods.find((method) => method.id === normalizedId) ?? methods[0]
}
