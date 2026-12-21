import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

test('admin shell discloses its local sample-data boundary', async () => {
  const source = await readFile(new URL('../src/admin/layouts/AdminShell.tsx', import.meta.url), 'utf8')

  assert.match(source, /Modo demo · no operativo/)
  assert.match(source, /Demostración local · no modifica datos de negocio/)
  assert.match(source, /Pedidos, permisos y contenidos mostrados son muestras/)
  assert.doesNotMatch(source, /Datos de trabajo activos/)
})

test('mobile admin navigation can be closed with Escape and returns focus to its trigger', async () => {
  const source = await readFile(new URL('../src/admin/layouts/AdminShell.tsx', import.meta.url), 'utf8')

  assert.match(source, /aria-label="Secciones del panel"/)
  assert.match(source, /event\.key !== 'Escape'/)
  assert.match(source, /closeMobileSidebar\(\)[\s\S]*?menuButtonRef\.current\?\.focus\(\)/)
})

test('CMS copy distinguishes browser-local drafts and review from publication', async () => {
  const source = await readFile(new URL('../src/admin/pages/ContentStudioPage.tsx', import.meta.url), 'utf8')

  assert.match(source, /Los cambios se guardan en este navegador; no se publican/)
  assert.match(source, /Borrador local de este navegador/)
  assert.match(source, /No se sincronizan con un servidor ni cambian el sitio publicado/)
  assert.match(source, /No registra aprobaciones reales ni publica contenido/)
  assert.match(source, /Ejemplo de flujo editorial · muestra/)
  assert.doesNotMatch(source, /no escribe en disco/i)
})

test('the CMS does not treat its zone index as an editable content document', async () => {
  const source = await readFile(new URL('../src/features/cms/data/cmsDefaultDocuments.ts', import.meta.url), 'utf8')

  assert.doesNotMatch(source, /editable-zones-map|siteMapPayload|CMS_DOCUMENT_SOURCE_PATHS\.editableZones/)
  assert.doesNotMatch(source, /from ['"].*config\/siteMap/)
})

test('editable Home zones map only to sections mounted by the current compact Home page', async () => {
  const homeSource = await readFile(new URL('../src/pages/Home.tsx', import.meta.url), 'utf8')
  const siteMap = await readFile(new URL('../src/config/siteMap.ts', import.meta.url), 'utf8')
  const documents = await readFile(new URL('../src/features/cms/data/cmsDefaultDocuments.ts', import.meta.url), 'utf8')

  assert.match(homeSource, /<HeroSection\s*\/>/)
  assert.match(homeSource, /<HomeServicesSection\s*\/>/)
  assert.match(homeSource, /data-zone="HOME_PROCESS"/)
  assert.match(homeSource, /homeProcessContent/)
  assert.match(siteMap, /id: 'HOME_HERO'[\s\S]*?filePath: 'src\/sections\/home\/HeroSection\.tsx'/)
  assert.match(siteMap, /id: 'HOME_SERVICES'[\s\S]*?filePath: 'src\/features\/home\/HomeServicesSection\.tsx'/)
  assert.match(siteMap, /id: 'HOME_PROCESS'[\s\S]*?filePath: 'src\/pages\/Home\.tsx'/)
  assert.doesNotMatch(siteMap, /id: 'HOME_(?:METRICS|FOUNDATION|EDITORIAL|PREPARATION|TRUST|FAQ|FINAL_CTA)'/)
  assert.match(documents, /zoneIds:\s*\[[\s\S]*?'HOME_HERO'[\s\S]*?'HOME_SERVICES'[\s\S]*?'HOME_PROCESS'/)
})

test('product detail zones resolve to the product editor with section-scoped fields', async () => {
  const documents = await readFile(new URL('../src/features/cms/data/cmsDefaultDocuments.ts', import.meta.url), 'utf8')
  const sectionPayload = await readFile(new URL('../src/features/cms/utils/cmsZonePayload.mjs', import.meta.url), 'utf8')

  assert.match(documents, /id: 'product-experience-content'[\s\S]*?zonePayloadKeys:\s*\{[\s\S]*?PRODUCT_HERO:\s*'product-section:hero'[\s\S]*?PRODUCT_FAQ:\s*'product-section:faq'/)
  const faqStart = documents.indexOf("id: 'faq-content'")
  const productStart = documents.indexOf("id: 'product-experience-content'")
  const bannerStart = documents.indexOf("id: 'banner-content'")
  const faqDefinition = documents.slice(faqStart, productStart)
  const bannerDefinition = documents.slice(bannerStart, faqStart)
  assert.doesNotMatch(faqDefinition, /PRODUCT_FAQ/)
  assert.doesNotMatch(bannerDefinition, /PRODUCT_FINAL_CTA/)
  assert.match(sectionPayload, /productSectionFields/)
})
