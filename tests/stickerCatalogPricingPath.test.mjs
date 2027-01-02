import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { calculateStickerPricing, STICKER_PACK_PRICES_CENTS } from '../src/features/product-options/pricing/stickerPricing.mjs'
import { getCartShippingMethods } from '../src/features/cart/utils/cartShipping.mjs'
import { calculateCartGrossTotals } from '../src/features/cart/utils/cartGrossTotals.mjs'
import { createStickerPricingHandler } from '../supabase/functions/_shared/stickerPricingHandler.mjs'

const catalogSource = await readFile(new URL('../src/catalog/products/accesorios.ts', import.meta.url), 'utf8')
const optionsSource = await readFile(new URL('../src/features/product-options/data/productOptionDefinitions.ts', import.meta.url), 'utf8')
const productRouteSource = await readFile(new URL('../src/pages/ProductoPegatinasPage.tsx', import.meta.url), 'utf8')
const legalNoticesSource = await readFile(new URL('../src/catalog/notices/legalNotices.ts', import.meta.url), 'utf8')
const conversionSource = await readFile(new URL('../src/catalog/conversion/conversionRegistry.ts', import.meta.url), 'utf8')
const stickerDefinition = optionsSource.slice(optionsSource.indexOf("entryId: 'pegatina-sin-laminar'"), optionsSource.indexOf("entryId: 'tarjetas-estandar'"))

const validConfig = {
  quantity: '100', shape: 'square', widthCm: '8', heightCm: '8', finish: 'matte',
  additionalDesigns: '0', adaptation: 'none',
}

async function post(handler, body, origin = 'https://ridaos-preview.example') {
  return handler(new Request('https://edge.example/sticker-pricing', {
    method: 'POST',
    headers: { origin, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  }))
}

test('Sticker Lab exposes one catalog product and only V1.1 configurator choices', () => {
  assert.match(catalogSource, /id: 'pegatina-sin-laminar'/)
  assert.doesNotMatch(catalogSource, /id: 'pegatina-laminada'/)
  assert.match(productRouteSource, /allowedProductIds=\{\['pegatina-sin-laminar'\]\}/)
  assert.match(stickerDefinition, /STICKER_PACK_OPTIONS/)
  assert.match(stickerDefinition, /value: 'matte', label: 'Mate'/)
  assert.match(stickerDefinition, /value: 'gloss', label: 'Brillo'/)
  assert.doesNotMatch(stickerDefinition, /outdoor-vinyl|outdoor-protect|premium-clear|sizePreset|lamination/)
  assert.match(catalogSource, /legalNotes: \[\s*'sticker_prices_vat_included'[\s\S]*?'sticker_preparation_and_delivery'/)
  assert.match(legalNoticesSource, /sticker_prices_vat_included: 'Todos los precios de Sticker Lab incluyen IVA\.'/)
  assert.match(legalNoticesSource, /sticker_preparation_and_delivery:[^\n]*48 horas laborables/)
  assert.match(optionsSource, /secondaryCtaHref: 'https:\/\/wa\.me\/34625660343'/)
  assert.doesNotMatch(conversionSource, /Precios sin IVA visibles en el flujo/)
})

test('canonical prices are exact fixed VAT-inclusive packs and show per-unit price', () => {
  assert.deepEqual(STICKER_PACK_PRICES_CENTS, {
    100: 4500, 200: 6500, 300: 8000, 500: 10000,
    1000: 18000, 1500: 24000, 2000: 28000,
  })
  for (const [quantity, totalCents] of Object.entries(STICKER_PACK_PRICES_CENTS)) {
    const result = calculateStickerPricing({ ...validConfig, quantity }, 'pegatina-sin-laminar')
    assert.equal(result.totalCents, totalCents)
    assert.equal(result.vatIncluded, true)
    assert.equal(result.canAddToCart, true)
    assert.equal(result.pricingPresentation, 'sticker-fixed-pack')
    assert.ok(result.breakdown.some((line) => line.includes('Precio por unidad:')))
  }
})

test('supported shape and finish choices have identical prices and enforce the 8 cm limit', () => {
  for (const shape of ['circle', 'square', 'custom']) {
    for (const finish of ['matte', 'gloss']) {
      const result = calculateStickerPricing({ ...validConfig, shape, finish }, 'pegatina-sin-laminar')
      assert.equal(result.totalCents, 4500)
      assert.equal(result.canAddToCart, true)
    }
  }
  assert.equal(calculateStickerPricing({ ...validConfig, widthCm: '8.01' }).canAddToCart, false)
  assert.equal(calculateStickerPricing({ ...validConfig, widthCm: '0' }).canAddToCart, false)
  assert.equal(calculateStickerPricing({ ...validConfig, shape: 'circle', widthCm: '7', heightCm: '8' }).canAddToCart, false)
  assert.equal(calculateStickerPricing({ ...validConfig, finish: 'outdoor-protect' }).canAddToCart, false)
})

test('additional designs and adaptation require an unpriced quote before direct purchase', () => {
  const extraDesigns = calculateStickerPricing({ ...validConfig, additionalDesigns: '1' })
  const adaptation = calculateStickerPricing({ ...validConfig, adaptation: 'requested' })

  assert.equal(extraDesigns.quoteRequired, true)
  assert.equal(extraDesigns.canAddToCart, false)
  assert.equal(extraDesigns.totalCents, 4500)
  assert.match(extraDesigns.warnings.join(' '), /requieren presupuesto/)
  assert.equal(adaptation.quoteRequired, true)
  assert.equal(adaptation.canAddToCart, false)
  assert.ok(adaptation.warnings.join(' ').includes('35 €/hora + IVA'))
})

test('read-only server pricing endpoint returns canonical amount and rejects wrong origin/config', async () => {
  const handler = createStickerPricingHandler('https://ridaos-preview.example')
  const valid = await post(handler, { productId: 'pegatina-sin-laminar', configuration: validConfig })
  assert.equal(valid.status, 200)
  const validBody = await valid.json()
  assert.equal(validBody.basePackCents, 4500)
  assert.equal(validBody.totalCents, 4500)
  assert.equal(validBody.vatIncluded, true)
  assert.equal(validBody.canAddToCart, true)
  assert.equal(validBody.pricingPresentation, 'sticker-fixed-pack')

  const quote = await post(handler, {
    productId: 'pegatina-sin-laminar',
    configuration: { ...validConfig, additionalDesigns: '1' },
  })
  const quoteBody = await quote.json()
  assert.equal(quoteBody.quoteRequired, true)
  assert.equal(quoteBody.finalTotalKnown, false)
  assert.equal(quoteBody.basePackCents, 4500)
  assert.equal(quoteBody.totalCents, null)

  assert.equal((await post(handler, { productId: 'pegatina-laminada', configuration: validConfig })).status, 400)
  assert.equal((await post(handler, { productId: 'pegatina-sin-laminar', configuration: { ...validConfig, quantity: '150' } })).status, 422)
  assert.equal((await post(handler, { productId: 'pegatina-sin-laminar', configuration: validConfig, totalCents: 1 })).status, 400)
  assert.equal((await post(handler, { productId: 'pegatina-sin-laminar', configuration: validConfig }, 'https://evil.example')).status, 403)
})

test('Sticker Lab shipping is five euros inclusive and mixed product shipping is not guessed', async () => {
  const sticker = { catalogEntryId: 'pegatina-sin-laminar', productType: 'accessory', pricing: { total: 45, vatIncluded: true } }
  const other = { catalogEntryId: 'flyer-a5', productType: 'paper', pricing: { total: 20, vatIncluded: false } }
  const stickerMethods = getCartShippingMethods([sticker])
  const shipped = stickerMethods.find((method) => method.id === 'standard')
  const pickup = stickerMethods.find((method) => method.id === 'pickup')
  assert.equal(shipped.price, 5)
  assert.equal(shipped.vatIncluded, true)
  assert.equal(pickup.price, 0)
  assert.equal(pickup.vatIncluded, true)

  const mixed = getCartShippingMethods([sticker, other])[0]
  assert.equal(mixed.requiresQuote, true)
  const totals = calculateCartGrossTotals([sticker, other], mixed, 0, 0.21)
  assert.equal(totals.total, 69.2)
})
