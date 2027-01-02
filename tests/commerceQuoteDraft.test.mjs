import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { consumeLocalQuoteDraft, createLocalQuoteDraft, saveLocalQuoteDraft } from '../src/features/cart/utils/localQuoteDraft.mjs'

const productDetail = await readFile(new URL('../src/features/products/product-detail/ProductExperiencePage.tsx', import.meta.url), 'utf8')
const quotePage = await readFile(new URL('../src/pages/SolicitarPresupuesto.tsx', import.meta.url), 'utf8')
const catalogSelectors = await readFile(new URL('../src/catalog/selectors/catalogSelectors.ts', import.meta.url), 'utf8')
const accessoriesCatalog = await readFile(new URL('../src/catalog/products/accesorios.ts', import.meta.url), 'utf8')

function createMemoryStorage() {
  const values = new Map()
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
    has: (key) => values.has(key),
  }
}

test('local product quote draft includes only bounded, non-free-text configuration values', () => {
  const draft = createLocalQuoteDraft({
    productId: 'rotulacion-vehiculo',
    productName: 'Rotulación de furgonetas',
    productHref: '#/producto/rotulacion-furgonetas',
    serviceKey: 'rotulacion',
    fields: [
      { key: 'vehicleSize', label: 'Tamaño', type: 'select', options: [{ value: 'van', label: 'Furgoneta' }] },
      { key: 'quantity', label: 'Unidades', type: 'quantity' },
      { key: 'width', label: 'Ancho', type: 'text' },
      { key: 'notes', label: 'Notas', type: 'textarea' },
      { key: 'file', label: 'Archivo', type: 'file' },
    ],
    configuration: { vehicleSize: 'van', quantity: '2', width: '300 cm', notes: 'dato privado', file: 'arte.pdf' },
  })

  assert.equal(draft.details, 'Producto configurado: Rotulación de furgonetas\nTamaño: Furgoneta\nUnidades: 2 uds')
  assert.doesNotMatch(draft.details, /300 cm|dato privado|arte\.pdf/)
  assert.equal(draft.productHref, '#/producto/rotulacion-furgonetas')
})

test('quote draft survives one route change in session storage and is consumed once', () => {
  const storage = createMemoryStorage()
  const saved = saveLocalQuoteDraft(storage, {
    productId: 'rotulacion-vehiculo',
    productName: 'Rotulación de furgonetas',
    productHref: '#/producto/rotulacion-furgonetas',
    serviceKey: 'rotulacion',
    fields: [{ key: 'quantity', label: 'Unidades', type: 'quantity' }],
    configuration: { quantity: '2' },
  })

  assert.equal(saved, true)
  assert.equal(storage.has('ridaos-commerce-local-quote-draft'), true)
  const draft = consumeLocalQuoteDraft(storage, ['rotulacion', 'otro'])
  assert.match(draft.details, /Unidades: 2 uds/)
  assert.equal(storage.has('ridaos-commerce-local-quote-draft'), false)
  assert.equal(consumeLocalQuoteDraft(storage, ['rotulacion', 'otro']), null)
})

test('invalid quote service and unavailable storage fail without breaking the blank draft', () => {
  const storage = createMemoryStorage()
  saveLocalQuoteDraft(storage, {
    productId: 'rotulacion-vehiculo', productName: 'Rotulación', productHref: 'https://example.invalid/', serviceKey: 'rotulacion',
  })
  assert.equal(consumeLocalQuoteDraft(storage, ['otro']), null)
  assert.equal(saveLocalQuoteDraft({ setItem() { throw new Error('storage blocked') } }, {
    productId: 'rotulacion-vehiculo', productName: 'Rotulación', serviceKey: 'rotulacion',
  }), false)
})

test('hybrid Sticker Lab quote keeps its catalog category in the local draft and quote route', () => {
  assert.match(accessoriesCatalog, /id: 'pegatina-sin-laminar',[\s\S]*?purchaseMode: 'hybrid'/)
  assert.match(catalogSelectors, /entry\.purchaseMode === 'quote' \|\| entry\.purchaseMode === 'hybrid'/)
  assert.match(productDetail, /getQuoteHref\(category\)/)
  assert.match(productDetail, /serviceKey: category,/)
})

test('quote form clearly prepares a local preview instead of claiming a remote request was sent', () => {
  assert.match(productDetail, /saveLocalQuoteDraft\(window\.sessionStorage/)
  assert.match(productDetail, /window\.location\.hash = primaryHref/)
  assert.match(quotePage, /Prototipo local: este formulario no envía solicitudes ni carga archivos/)
  assert.match(quotePage, /Preparar borrador local/)
  assert.match(quotePage, /Vista previa local/)
  assert.match(quotePage, /No se ha enviado a Ridaos ni guardado en un servidor/)
  assert.match(quotePage, /aria-pressed=\{form\.service === service\.key\}/)
  assert.match(quotePage, /<div role="status" aria-live="polite">\s*<CtaPanel/)
  assert.match(quotePage, /En esta versión no se transmite ni se crea una solicitud comercial/)
  assert.match(quotePage, /Esta pantalla no permite adjuntar archivos ni recibir una propuesta/)
  assert.doesNotMatch(quotePage, /Lo que recibira el equipo|te respondera con una propuesta|Adjuntar una referencia visual/)
  assert.doesNotMatch(quotePage, /Enviar solicitud|Solicitud recibida/)
})
