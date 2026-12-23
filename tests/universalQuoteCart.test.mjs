import test from 'node:test'
import assert from 'node:assert/strict'
import { buildQuotePrefill, createQuoteCartDraft } from '../src/catalog/adapters/quoteCartAdapter.mjs'
import { getLocalQuoteDraftPrefill } from '../src/features/quotes/quoteDraftPrefill.mjs'
import { createEditorialQuoteDraft } from '../src/features/quotes/editorialQuoteDraft.mjs'
import { migrateCartState } from '../src/features/cart/utils/migrateCartState.mjs'

const stickerEntry = {
  id: 'pegatina-laminada',
  category: 'papeleria',
  name: 'Pegatinas laminadas',
  route: '#/producto/pegatinas-personalizadas',
  configuratorFields: [
    { key: 'shape', type: 'select', label: 'Forma', options: [{ value: 'circle', label: 'Circular' }] },
    { key: 'quantity', type: 'quantity', label: 'Cantidad', min: 1 },
    { key: 'width', type: 'text', label: 'Ancho' },
    { key: 'finish', type: 'variant', label: 'Acabado', options: [{ value: 'matte', label: 'Mate' }] },
    { key: 'file', type: 'file', label: 'Archivo' },
    { key: 'notes', type: 'textarea', label: 'Notas' },
  ],
}

test('quote-first cart draft keeps configuration but never becomes a priced order or stores file details', () => {
  const draft = createQuoteCartDraft(stickerEntry, {
    shape: 'circle',
    quantity: '250',
    file: 'customer-artwork.pdf',
    width: '2m, indica 180cm y consulta a Marta',
    finish: 'contacta conmigo en nombre@ejemplo.invalid',
    notes: 'Private customer note',
  }, { id: 'draft-1', addedAt: '2026-12-23T12:00:00.000Z' })

  assert.deepEqual(draft, {
    id: 'draft-1',
    productName: 'Pegatinas laminadas',
    serviceKey: 'papeleria',
    productHref: '#/producto/pegatinas-personalizadas',
    selectedOptions: ['Forma: Circular', 'Cantidad: 250 uds'],
    addedAt: '2026-12-23T12:00:00.000Z',
  })
  assert.equal('pricing' in draft, false)
  assert.equal(JSON.stringify(draft).includes('customer-artwork.pdf'), false)
  assert.equal(JSON.stringify(draft).includes('Private customer note'), false)
  assert.equal(JSON.stringify(draft).includes('Marta'), false)
  assert.equal(JSON.stringify(draft).includes('nombre@ejemplo.invalid'), false)
})

test('quote draft prefill uses only catalog options and validated numeric values', () => {
  const prefill = buildQuotePrefill(stickerEntry, {
    shape: 'circle',
    quantity: '250',
    width: '2m, indica 180cm y consulta a Marta',
    finish: 'nombre@ejemplo.invalid',
    notes: 'Private customer note',
    file: 'customer-artwork.pdf',
  })

  assert.deepEqual(prefill, {
    productName: 'Pegatinas laminadas',
    serviceKey: 'papeleria',
    selectedOptions: ['Forma: Circular', 'Cantidad: 250 uds'],
  })
  assert.equal(JSON.stringify(prefill).includes('Marta'), false)
  assert.equal(JSON.stringify(prefill).includes('nombre@ejemplo.invalid'), false)
  assert.equal(JSON.stringify(prefill).includes('customer-artwork.pdf'), false)
})

test('quote form ignores free text in the URL and loads a matching local draft by ID', () => {
  const draft = createQuoteCartDraft(stickerEntry, { shape: 'circle', quantity: '250' }, { id: 'draft-1' })
  const loaded = getLocalQuoteDraftPrefill('#/presupuesto?service=wrapping&draft=draft-1&brief=person%40example.invalid', [draft])

  assert.deepEqual(loaded, {
    service: 'papeleria',
    details: 'Pegatinas laminadas · Forma: Circular · Cantidad: 250 uds',
  })
  assert.equal(loaded.details.includes('person@example.invalid'), false)
  assert.equal(getLocalQuoteDraftPrefill('#/presupuesto?draft=unknown&brief=private', [draft]), null)
})

test('editorial quote flow stores only the selected site-provided choice in the shared quote cart shape', () => {
  const draft = createEditorialQuoteDraft({
    id: 'editorial-1',
    service: 'ppf',
    productName: 'Protección PPF, definida para tu proyecto.',
    productHref: '#/servicios/ppf',
    decisionLabel: 'Zona que quieres consultar',
    selection: 'Zona frontal',
    choices: ['Zona frontal', 'Zona lateral'],
    addedAt: '2026-12-23T12:00:00.000Z',
  })

  assert.deepEqual(draft, {
    id: 'editorial-1',
    productName: 'Protección PPF, definida para tu proyecto.',
    serviceKey: 'ppf',
    productHref: '#/servicios/ppf',
    selectedOptions: ['Zona que quieres consultar: Zona frontal'],
    addedAt: '2026-12-23T12:00:00.000Z',
  })
  assert.equal(createEditorialQuoteDraft({ service: 'ppf', productName: 'x', productHref: '#/servicios/ppf', decisionLabel: 'x', selection: 'person@example.invalid', choices: ['Zona frontal'] })?.selectedOptions.length, 0)
})

test('version 2 cart migration adds an empty quote draft list without changing DTI order lines', () => {
  const dtiItem = { id: 'dti-1', productType: 'dtf', productName: 'DTI Innuro por metro' }
  const state = migrateCartState({ items: [dtiItem], shippingMethod: 'pickup', couponCode: '' }, 2)

  assert.deepEqual(state.items, [dtiItem])
  assert.deepEqual(state.quoteDrafts, [])
  assert.equal(state.shippingMethod, 'pickup')
})

test('version 1 cart migration preserves legacy DTI normalization and adds quote drafts', () => {
  const legacyItem = {
    id: 'legacy-dti',
    productType: 'dtf',
    productName: 'DTF por metro',
    configuration: { meters: 2, notes: '' },
    pricing: { unitPrice: 1, subtotal: 2, extras: 0, total: 2 },
    artwork: { fileName: 'art.pdf' },
  }
  const state = migrateCartState({ items: [legacyItem], shippingMethod: 'express', couponCode: '' }, 1)

  assert.equal(state.items[0].productName, 'DTI Innuro por metro')
  assert.equal(state.items[0].pricing.total, 30)
  assert.equal(state.shippingMethod, 'standard')
  assert.deepEqual(state.quoteDrafts, [])
})
