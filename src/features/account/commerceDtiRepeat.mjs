const DTI_ROUTE = '#/producto/dti-por-metro'
const STICKER_ROUTE = '#/producto/pegatinas-personalizadas'
const STICKER_PACKS = new Set(['100', '200', '300', '500', '1000', '1500', '2000'])
const STICKER_SHAPES = new Set(['circle', 'square', 'custom'])
const STICKER_FINISHES = new Set(['matte', 'gloss'])

function isValidMeters(value) {
  return typeof value === 'number'
    && Number.isFinite(value)
    && value >= 1
    && value <= 10
    && Math.round(value * 10) === value * 10
}

export function createCommerceDtiRepeatHref(meters) {
  if (!isValidMeters(meters)) return DTI_ROUTE
  return `${DTI_ROUTE}?repeatMeters=${encodeURIComponent(String(meters))}`
}

export function readCommerceDtiRepeatMeters(hash) {
  if (typeof hash !== 'string') return null
  const [route, query = ''] = hash.split('?', 2)
  if (route !== DTI_ROUTE) return null

  const values = new URLSearchParams(query).getAll('repeatMeters')
  if (values.length !== 1 || !/^\d+(?:\.\d)?$/.test(values[0])) return null
  const meters = Number(values[0])
  return isValidMeters(meters) ? meters : null
}

function normalizeStickerRepeatConfiguration(configuration) {
  if (!configuration || typeof configuration !== 'object' || Array.isArray(configuration)) return null
  const quantity = String(configuration.quantity ?? '')
  const shape = configuration.shape
  const finish = configuration.finish
  const widthCm = Number(configuration.widthCm)
  const heightCm = Number(configuration.heightCm)
  if (!STICKER_PACKS.has(quantity) || !STICKER_SHAPES.has(shape) || !STICKER_FINISHES.has(finish)
    || !Number.isFinite(widthCm) || !Number.isFinite(heightCm) || widthCm <= 0 || heightCm <= 0 || widthCm > 8 || heightCm > 8
    || (shape !== 'custom' && Math.abs(widthCm - heightCm) > 0.001)) return null
  return { quantity, shape, widthCm: String(widthCm), heightCm: String(heightCm), finish }
}

/** Carry only the current Sticker Lab options into its configurator; files, notes and quote state never follow. */
export function createCommerceStickerRepeatHref(configuration) {
  const normalized = normalizeStickerRepeatConfiguration(configuration)
  if (!normalized) return STICKER_ROUTE
  const query = new URLSearchParams({
    repeatStickerQuantity: normalized.quantity,
    repeatStickerShape: normalized.shape,
    repeatStickerWidthCm: normalized.widthCm,
    repeatStickerHeightCm: normalized.heightCm,
    repeatStickerFinish: normalized.finish,
  })
  return `${STICKER_ROUTE}?${query.toString()}`
}

export function readCommerceStickerRepeatConfiguration(hash) {
  if (typeof hash !== 'string') return null
  const [route, query = ''] = hash.split('?', 2)
  if (route !== STICKER_ROUTE) return null
  const params = new URLSearchParams(query)
  const names = ['repeatStickerQuantity', 'repeatStickerShape', 'repeatStickerWidthCm', 'repeatStickerHeightCm', 'repeatStickerFinish']
  if (params.getAll('repeatStickerQuantity').length !== 1 || names.some((name) => params.getAll(name).length !== 1)) return null
  return normalizeStickerRepeatConfiguration({
    quantity: params.get('repeatStickerQuantity'),
    shape: params.get('repeatStickerShape'),
    widthCm: params.get('repeatStickerWidthCm'),
    heightCm: params.get('repeatStickerHeightCm'),
    finish: params.get('repeatStickerFinish'),
  })
}
