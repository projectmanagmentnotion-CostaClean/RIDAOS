import assert from 'node:assert/strict'
import test from 'node:test'
import { adminControlAreas } from '../src/admin/pages/adminControlAreas.mjs'

test('Control Center statuses describe current scope and do not invent customer or account integrations', () => {
  const qaProject = adminControlAreas.find(({ title }) => title === 'Proyecto de datos QA')
  const ecommerce = adminControlAreas.find(({ title }) => title === 'Ecommerce')
  const content = adminControlAreas.find(({ title }) => title === 'Contenidos')
  const customerArea = adminControlAreas.find(({ title }) => title === 'Área del cliente')
  const accounts = adminControlAreas.find(({ title }) => title === 'Usuarios e integraciones')

  assert.equal(qaProject.status, 'Aislado · Free')
  assert.match(qaProject.detail, /esquema y la conexión aún no están activos/)
  assert.match(ecommerce.detail, /reservada a DTI/)
  assert.match(content.detail, /este navegador/)
  assert.match(content.detail, /todavía no publica ni sincroniza cambios/)
  assert.equal(customerArea.href, undefined)
  assert.equal(accounts.status, 'Muestras locales')
})
