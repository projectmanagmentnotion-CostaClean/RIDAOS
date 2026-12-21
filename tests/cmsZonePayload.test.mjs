import assert from 'node:assert/strict'
import test from 'node:test'
import { getCmsZonePayload, mergeCmsZonePayload } from '../src/features/cms/utils/cmsZonePayload.mjs'

test('zone editor projects only its mapped section and preserves sibling content on edits', () => {
  const original = {
    homeHeroContent: { title: 'Hero' },
    homeMetricsContent: { count: 4 },
  }

  assert.deepEqual(getCmsZonePayload(original, 'homeHeroContent'), { title: 'Hero' })
  assert.deepEqual(mergeCmsZonePayload(original, 'homeHeroContent', { title: 'Updated' }), {
    homeHeroContent: { title: 'Updated' },
    homeMetricsContent: { count: 4 },
  })
})

test('unmapped documents retain the existing whole-payload editing behavior', () => {
  const payload = { title: 'Document' }
  assert.equal(getCmsZonePayload(payload), payload)
  assert.deepEqual(mergeCmsZonePayload(payload, undefined, { title: 'Changed' }), { title: 'Changed' })
})

test('product section zones expose only their matching editorial fields across categories', () => {
  const original = {
    textil: { fallbackTitle: 'Textil', faqTitle: 'FAQ textil', galleryFrames: [{ title: 'Sudadera' }] },
    rotulacion: { fallbackTitle: 'Vehículos', faqTitle: 'FAQ vehículos', galleryFrames: [{ title: 'Furgoneta' }] },
  }

  assert.deepEqual(getCmsZonePayload(original, 'product-section:faq'), {
    textil: { faqTitle: 'FAQ textil' },
    rotulacion: { faqTitle: 'FAQ vehículos' },
  })

  const edited = mergeCmsZonePayload(original, 'product-section:faq', {
    textil: { faqTitle: 'Preguntas de textil', fallbackTitle: 'No editable desde FAQ' },
    rotulacion: { faqTitle: 'Preguntas de vehículos' },
  })
  assert.deepEqual(edited, {
    textil: { fallbackTitle: 'Textil', faqTitle: 'Preguntas de textil', galleryFrames: [{ title: 'Sudadera' }] },
    rotulacion: { fallbackTitle: 'Vehículos', faqTitle: 'Preguntas de vehículos', galleryFrames: [{ title: 'Furgoneta' }] },
  })
})

test('catalog product zone exposes editorial fields and preserves commercial siblings on merge', () => {
  const original = {
    editableCatalogProducts: [
      { id: 'p-1', name: 'Producto', description: 'Descripción', shortDescription: 'Resumen', category: 'print', basePrice: 15, tags: ['direct'] },
      { id: 'p-2', name: 'Otro', description: 'Otra descripción', shortDescription: 'Otra línea', category: 'textil', basePrice: null },
    ],
    editableCatalogCategories: [{ key: 'print', label: 'Impresión', description: 'Categoría', route: '#/catalogo/print' }],
    catalogMock: { marker: 'preserve' },
  }

  assert.deepEqual(getCmsZonePayload(original, 'catalog-section:products'), [
    { id: 'p-1', name: 'Producto', description: 'Descripción', shortDescription: 'Resumen' },
    { id: 'p-2', name: 'Otro', description: 'Otra descripción', shortDescription: 'Otra línea' },
  ])

  const updated = mergeCmsZonePayload(original, 'catalog-section:products', [
    { name: 'Producto revisado', description: 'Copy actualizado', shortDescription: 'Resumen corto', category: 'hacked', basePrice: 0 },
    { name: 'Otro', description: 'Otra descripción', shortDescription: 'Otra línea' },
  ])
  assert.deepEqual(updated.editableCatalogProducts[0], {
    ...original.editableCatalogProducts[0],
    name: 'Producto revisado',
    description: 'Copy actualizado',
    shortDescription: 'Resumen corto',
  })
  assert.deepEqual(updated.editableCatalogCategories, original.editableCatalogCategories)
  assert.deepEqual(updated.catalogMock, original.catalogMock)
})

test('service CMS zone exposes editorial copy and preserves routing, composition and media fields', () => {
  const original = {
    serviceEditorials: {
      ppf: {
        key: 'ppf', service: 'ppf', composition: 'precision', eyebrow: 'PPF', title: 'Protección PPF',
        description: 'Consulta técnica', visualTitle: 'Mapa conceptual', visualNote: 'Imagen conceptual',
        visualSrc: '/assets/ppf.webp', baseVisualSrc: '/assets/ppf-base.webp', cta: 'Consultar PPF',
        detailTitle: 'Alcance', detailCopy: 'Se concreta al revisar', nextSteps: ['Vehículo'],
        decisionLabel: 'Zona', decisions: [{ label: 'Frontal', detail: 'Consultar' }],
      },
    },
    other: { retained: true },
  }

  assert.deepEqual(getCmsZonePayload(original, 'service-section:editorials'), {
    ppf: {
      eyebrow: 'PPF', title: 'Protección PPF', description: 'Consulta técnica', visualTitle: 'Mapa conceptual',
      visualNote: 'Imagen conceptual', cta: 'Consultar PPF', detailTitle: 'Alcance', detailCopy: 'Se concreta al revisar',
      nextSteps: ['Vehículo'], decisionLabel: 'Zona', decisions: [{ label: 'Frontal', detail: 'Consultar' }],
    },
  })

  const updated = mergeCmsZonePayload(original, 'service-section:editorials', {
    ppf: { title: 'Protección actualizada', composition: 'hacked', service: 'direct-sale', visualSrc: '/unapproved.webp' },
  })
  assert.equal(updated.serviceEditorials.ppf.title, 'Protección actualizada')
  assert.equal(updated.serviceEditorials.ppf.service, 'ppf')
  assert.equal(updated.serviceEditorials.ppf.composition, 'precision')
  assert.equal(updated.serviceEditorials.ppf.visualSrc, '/assets/ppf.webp')
  assert.deepEqual(updated.other, { retained: true })
})
