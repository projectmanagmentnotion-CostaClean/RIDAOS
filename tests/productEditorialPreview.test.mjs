import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveProductEditorialPreview } from '../src/features/products/product-detail/utils/resolveProductEditorialPreview.mjs'

const base = {
  key: 'dtf',
  sections: ['hero', 'configurator', 'final-cta'],
  faqTitle: 'FAQ base',
  fallbackEyebrow: 'DTI',
  fallbackTitle: 'Título base',
  fallbackDescription: 'Descripción base',
  heroStickerWords: ['original'],
  supportSections: [{ label: 'Base', title: 'Ayuda base', items: ['Paso base'] }],
  storyBlocks: [{ id: 'story-1', eyebrow: 'Base', title: 'Historia base', description: 'Texto base', bullets: ['Uno'] }],
  galleryFrames: [{ id: 'gallery-1', label: 'Base', title: 'Imagen base', description: 'Detalle base', assetPath: '/assets/approved.webp' }],
  processSteps: [{ id: 'step-1', title: 'Paso base', description: 'Detalle base' }],
  finalCta: { primaryHref: '#/checkout', primaryLabel: 'Comprar' },
  recommendations: [{ id: 'rec-1', title: 'Base', href: '#/catalogo' }],
}

test('product preview applies page copy and gallery/process text without changing routes or purchase structure', () => {
  const resolved = resolveProductEditorialPreview(base, {
    fallbackTitle: 'Título de prueba',
    storyBlocks: [{ id: 'attacker-id', eyebrow: 'Borrador', title: 'Historia de prueba', description: 'Texto de prueba', bullets: ['Cambio'] }],
    galleryFrames: [{ id: 'attacker-id', label: 'Detalle', title: 'Marco de prueba', description: 'Descripción visual' }],
    processSteps: [{ id: 'attacker-id', title: 'Revisión', description: 'Texto de proceso' }],
    finalCta: { primaryHref: 'javascript:alert(1)', primaryLabel: 'Cambiar' },
    sections: ['hero'],
  })

  assert.equal(resolved.fallbackTitle, 'Título de prueba')
  assert.equal(resolved.storyBlocks[0].title, 'Historia de prueba')
  assert.equal(resolved.galleryFrames[0].title, 'Marco de prueba')
  assert.equal(resolved.processSteps[0].title, 'Revisión')
  assert.equal(resolved.galleryFrames[0].assetPath, '/assets/approved.webp')
  assert.deepEqual(resolved.sections, base.sections)
  assert.deepEqual(resolved.finalCta, base.finalCta)
  assert.deepEqual(resolved.recommendations, base.recommendations)
})

test('product preview falls back for malformed or oversized editorial values', () => {
  const resolved = resolveProductEditorialPreview(base, {
    fallbackTitle: 'x'.repeat(2_001),
    heroStickerWords: ['ok', null],
    processSteps: new Array(13).fill({ title: 'Too many' }),
    storyBlocks: [{ title: 'Safe partial row', bullets: 'not an array' }],
  })

  assert.equal(resolved.fallbackTitle, base.fallbackTitle)
  assert.deepEqual(resolved.heroStickerWords, base.heroStickerWords)
  assert.deepEqual(resolved.processSteps, base.processSteps)
  assert.equal(resolved.storyBlocks[0].title, 'Safe partial row')
  assert.deepEqual(resolved.storyBlocks[0].bullets, base.storyBlocks[0].bullets)
  const invalidRow = resolveProductEditorialPreview(base, { storyBlocks: [null] })
  assert.deepEqual(invalidRow.storyBlocks, base.storyBlocks)
})

test('product preview ignores unavailable drafts', () => {
  assert.equal(resolveProductEditorialPreview(base, null), base)
})
