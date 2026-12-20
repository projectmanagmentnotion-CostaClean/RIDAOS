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
