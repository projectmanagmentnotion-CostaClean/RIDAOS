import assert from 'node:assert/strict'
import test from 'node:test'
import { createCommerceDtiRepeatHref, createCommerceStickerRepeatHref, readCommerceDtiRepeatMeters, readCommerceStickerRepeatConfiguration } from '../src/features/account/commerceDtiRepeat.mjs'

test('DTI repeat carries only a valid meter choice', () => {
  const href = createCommerceDtiRepeatHref(2.5)
  assert.equal(href, '#/producto/dti-por-metro?repeatMeters=2.5')
  assert.equal(readCommerceDtiRepeatMeters(href), 2.5)
  assert.equal(readCommerceDtiRepeatMeters('#/producto/dti-por-metro?repeatMeters=2&repeatMeters=3'), null)
})

test('Sticker repeat carries only approved product options and drops prior file or quote state', () => {
  const href = createCommerceStickerRepeatHref({
    quantity: '1000', shape: 'custom', widthCm: 7.5, heightCm: 4, finish: 'gloss',
    file: 'old-artwork.pdf', notes: 'old notes', adaptation: 'requested', additionalDesigns: '3',
  })
  assert.equal(href, '#/producto/pegatinas-personalizadas?repeatStickerQuantity=1000&repeatStickerShape=custom&repeatStickerWidthCm=7.5&repeatStickerHeightCm=4&repeatStickerFinish=gloss')
  assert.deepEqual(readCommerceStickerRepeatConfiguration(href), {
    quantity: '1000', shape: 'custom', widthCm: '7.5', heightCm: '4', finish: 'gloss',
  })
  assert.equal(href.includes('old-artwork'), false)
  assert.equal(href.includes('additionalDesigns'), false)
})

test('Sticker repeat rejects unsupported packs, dimensions, and duplicate option values', () => {
  assert.equal(createCommerceStickerRepeatHref({ quantity: '750', shape: 'circle', widthCm: 4, heightCm: 4, finish: 'matte' }), '#/producto/pegatinas-personalizadas')
  assert.equal(readCommerceStickerRepeatConfiguration('#/producto/pegatinas-personalizadas?repeatStickerQuantity=100&repeatStickerQuantity=200&repeatStickerShape=circle&repeatStickerWidthCm=4&repeatStickerHeightCm=4&repeatStickerFinish=matte'), null)
  assert.equal(readCommerceStickerRepeatConfiguration('#/producto/pegatinas-personalizadas?repeatStickerQuantity=100&repeatStickerShape=circle&repeatStickerWidthCm=9&repeatStickerHeightCm=4&repeatStickerFinish=matte'), null)
  assert.equal(readCommerceStickerRepeatConfiguration('#/producto/dtf-por-metro?repeatStickerQuantity=100&repeatStickerShape=circle&repeatStickerWidthCm=4&repeatStickerHeightCm=4&repeatStickerFinish=matte'), null)
})
