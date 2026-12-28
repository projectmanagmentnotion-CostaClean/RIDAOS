const PRODUCT_IDS = Object.freeze({
  DTI: 'dtf-metro',
  STICKER: 'pegatina-sin-laminar',
})

const STICKER_CONFIGURATION_KEYS = new Set([
  'quantity', 'shape', 'widthCm', 'heightCm', 'finish', 'additionalDesigns', 'adaptation', 'adaptationRequested',
])

function requireRecord(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new TypeError(`${label} is invalid`)
  return value
}

/** Build the minimal pricing DTO; local totals, artwork metadata and customer details never cross this boundary. */
export function buildCommerceCartPricingRequest(items, shippingMethod) {
  if (!Array.isArray(items) || items.length < 1 || items.length > 20) throw new RangeError('Cart line count is invalid')
  if (!['pickup', 'standard'].includes(shippingMethod)) throw new TypeError('Shipping method is invalid')

  return {
    shippingMethod,
    items: items.map((rawItem) => {
      const item = requireRecord(rawItem, 'Cart line')
      if (typeof item.id !== 'string' || item.id.length < 1 || item.id.length > 120 || item.id.trim() !== item.id) {
        throw new TypeError('Cart line id is invalid')
      }
      const lineQuantity = item.lineQuantity ?? 1
      if (!Number.isSafeInteger(lineQuantity) || lineQuantity < 1 || lineQuantity > 10_000) {
        throw new RangeError('Cart line quantity is invalid')
      }

      if (item.catalogEntryId === PRODUCT_IDS.DTI) {
        const configuration = requireRecord(item.configuration, 'DTI configuration')
        return {
          lineId: item.id,
          lineQuantity,
          productId: PRODUCT_IDS.DTI,
          configuration: {
            meters: configuration.meters,
            ...(configuration.adaptationRequested === undefined ? {} : { adaptationRequested: configuration.adaptationRequested }),
          },
        }
      }

      if (item.catalogEntryId === PRODUCT_IDS.STICKER) {
        const configuration = requireRecord(item.configuration, 'Sticker configuration')
        const options = requireRecord(configuration.options, 'Sticker options')
        if (Object.keys(options).some((key) => !STICKER_CONFIGURATION_KEYS.has(key))) {
          throw new TypeError('Sticker configuration contains an unsupported field')
        }
        return {
          lineId: item.id,
          lineQuantity,
          productId: PRODUCT_IDS.STICKER,
          configuration: { ...options },
        }
      }

      throw new TypeError('Cart product is not supported by Commerce pricing')
    }),
  }
}
