import assert from 'node:assert/strict'
import test from 'node:test'
import { cartRecommendations } from '../src/features/cart/data/cartRecommendations.ts'
import { resolvePublicationPolicy } from '../src/config/publicationPolicy.mjs'
import { getVisibleCartRecommendations } from '../src/features/cart/utils/cartRecommendationVisibility.mjs'

test('Sticker Lab recommendation appears in full storefront with approved gross entry price', () => {
  const fullStorefront = resolvePublicationPolicy('localhost')
  const visible = getVisibleCartRecommendations(cartRecommendations, fullStorefront)
  const sticker = visible.find((recommendation) => recommendation.id === 'sticker-lab')

  assert.ok(sticker)
  assert.equal(sticker.href, '#/producto/pegatinas-personalizadas')
  assert.equal(sticker.catalogEntryId, 'pegatina-sin-laminar')
  assert.match(sticker.priceLabel, /^100 uds: 45 € · desde 0,14 €\/ud · IVA incl\.$/)
  assert.match(sticker.description, /100 a 2\.000.*mate o brillo sin laminar/)
})

test('already-carted product is not recommended again', () => {
  const fullStorefront = resolvePublicationPolicy('localhost')
  const visible = getVisibleCartRecommendations(cartRecommendations, fullStorefront, [
    { catalogEntryId: 'pegatina-sin-laminar' },
  ])

  assert.equal(visible.some((recommendation) => recommendation.id === 'sticker-lab'), false)
  assert.equal(visible.some((recommendation) => recommendation.id === 'textil'), true)
})

test('DTI Only publication suppresses the Sticker Lab recommendation', () => {
  const dtiOnly = resolvePublicationPolicy('dti.ridaosprint.com', {
    dti_only_mode: true,
    published_product_codes: ['dti-innuro', 'accesorios'],
  })
  const visible = getVisibleCartRecommendations(cartRecommendations, dtiOnly)

  assert.equal(visible.some((recommendation) => recommendation.id === 'sticker-lab'), false)
  assert.equal(visible.some((recommendation) => recommendation.id === 'textil'), false)
})
