import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const neonCatalog = await readFile(new URL('../src/catalog/services/neones.ts', import.meta.url), 'utf8')
const resultPanel = await readFile(new URL('../src/components/CatalogResultPanel.tsx', import.meta.url), 'utf8')
const neonContent = await readFile(new URL('../src/catalog/content/entries/neones.content.ts', import.meta.url), 'utf8')
const productExperienceContent = await readFile(new URL('../src/features/products/product-detail/data/productExperienceContent.ts', import.meta.url), 'utf8')

test('neon quote flow does not publish an unconfirmed numeric range or generic payment terms', () => {
  assert.doesNotMatch(neonCatalog, /range:\s*\{/)
  assert.doesNotMatch(neonCatalog, /defaultCommercialNoticeKeys/)
  assert.match(neonCatalog, /legalNotes:\s*\['production_subject_to_review'\]/)
  assert.doesNotMatch(neonContent, /rango base|entra en rango|pieza decorativa simple/i)
  assert.doesNotMatch(productExperienceContent, /situar el rango|diferencia entre rango orientativo/i)
  assert.match(neonContent, /No hay una tarifa cerrada publicada/)
  assert.match(neonContent, /continuar por correo o WhatsApp y confirmar el envío/)
  assert.doesNotMatch(neonContent, /canal de envío comercial sigue pendiente de confirmación/)
})

test('quote-only result panel does not render a zero euro estimate', () => {
  assert.match(resultPanel, /const hasKnownPrice = result\.total > 0 \|\| Boolean\(result\.rangeLabel\)/)
  assert.match(resultPanel, /: 'A consultar'/)
  assert.match(resultPanel, /El precio y el alcance se confirmarán al preparar la propuesta\./)
})
