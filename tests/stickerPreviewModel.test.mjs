import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveStickerPreviewModel } from '../src/features/products/product-detail/components/stickerPreviewModel.mjs'

test('Sticker Lab model reflects selected sticker options', () => {
  const model = resolveStickerPreviewModel({
    shape: 'kiss-cut',
    material: 'transparent',
    finish: 'gloss',
    sizePreset: '10x10',
  })

  assert.deepEqual(model, {
    shape: 'kiss-cut',
    shapeLabel: 'Medio corte / kiss cut',
    material: 'transparent',
    materialLabel: 'Material transparente',
    finish: 'gloss',
    finishLabel: 'Acabado brillo',
    size: '10x10',
    sizeLabel: '10 × 10 cm',
    isKissCut: true,
  })
})

test('Sticker Lab model fails safely for missing or unknown values', () => {
  const model = resolveStickerPreviewModel({ shape: 'not-a-shape', material: 'unknown' })
  assert.equal(model.shape, 'custom')
  assert.equal(model.material, 'white')
  assert.equal(model.finish, 'matte')
  assert.equal(model.size, 'custom')
  assert.equal(model.isKissCut, false)
})
