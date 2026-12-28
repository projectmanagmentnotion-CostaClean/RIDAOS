import assert from 'node:assert/strict'
import { access, readFile } from 'node:fs/promises'
import test from 'node:test'
import { getProductAssetPresentation, shouldLoadProductAsset } from '../src/features/product-options/utils/productAssetPresentation.mjs'

const productHero = await readFile(new URL('../src/features/product-options/components/ProductVisualHero.tsx', import.meta.url), 'utf8')
const productGallery = await readFile(new URL('../src/features/products/product-gallery/ProductGalleryFrame.tsx', import.meta.url), 'utf8')
const stickerDefinition = await readFile(new URL('../src/features/product-options/data/productOptionDefinitions.ts', import.meta.url), 'utf8')
const dtiDefinition = stickerDefinition.slice(stickerDefinition.indexOf("entryId: 'dtf-metro'"), stickerDefinition.indexOf("entryId: 'rotulacion-basica'"))

test('only available or explicitly conceptual product assets are requested', () => {
  assert.equal(shouldLoadProductAsset('available'), true)
  assert.equal(shouldLoadProductAsset('mock'), true)
  assert.equal(shouldLoadProductAsset('required'), false)
  assert.equal(shouldLoadProductAsset('pending'), false)
  assert.match(productHero, /shouldLoadProductAsset\(hero\.asset\.status\)/)
  assert.match(productGallery, /shouldLoadProductAsset\(assetStatus \?\? 'pending'\)/)
})

test('missing product artwork is disclosed as pending instead of a real reference', async () => {
  assert.match(getProductAssetPresentation('mock').title, /Ilustración conceptual/)
  assert.match(getProductAssetPresentation('required').title, /pendiente/)
  assert.match(getProductAssetPresentation('pending').detail, /aún no está disponible/)
  assert.equal(getProductAssetPresentation('toString').title, getProductAssetPresentation('pending').title)
  assert.equal(getProductAssetPresentation('__proto__').title, getProductAssetPresentation('pending').title)
  assert.doesNotMatch(productHero, /Referencia principal del producto/)
  assert.match(stickerDefinition, /\/assets\/previews\/stickers\/sticker-lab-illustration\.svg/)
  await access(new URL('../public/assets/previews/stickers/sticker-lab-illustration.svg', import.meta.url))
})

test('DTI concept art is present and labeled as conceptual in the product definition', async () => {
  assert.match(dtiDefinition, /\/assets\/previews\/dti\/dti-innuro-concept\.svg/)
  assert.match(dtiDefinition, /'mock'/)
  assert.match(dtiDefinition, /no es una fotografía ni una muestra fabricada/)
  await access(new URL('../public/assets/previews/dti/dti-innuro-concept.svg', import.meta.url))
})
