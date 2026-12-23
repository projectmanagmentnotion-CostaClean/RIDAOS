import assert from 'node:assert/strict'
import test from 'node:test'
import { adminControlAreas, getAdminControlAreas } from '../src/admin/pages/adminControlAreas.mjs'

test('Control Center statuses describe current scope and do not invent customer or account integrations', () => {
  const qaProject = adminControlAreas.find(({ title }) => title === 'Proyecto de datos QA')
  const ecommerce = adminControlAreas.find(({ title }) => title === 'Ecommerce')
  const content = adminControlAreas.find(({ title }) => title === 'Contenidos')
  const customerArea = adminControlAreas.find(({ title }) => title === 'Área del cliente')
  const accounts = adminControlAreas.find(({ title }) => title === 'Usuarios e integraciones')

  assert.equal(qaProject.status, 'Aislado · Free')
  assert.match(qaProject.detail, /esquema base ya está aplicado/)
  assert.match(qaProject.detail, /Preview aún no está conectada/)
  assert.equal(ecommerce.status, 'Borrador local · DTI-only')
  assert.match(ecommerce.detail, /reservada a DTI/)
  assert.match(ecommerce.detail, /todavía no se guardan ni se envían/)
  assert.equal(ecommerce.href, '#/solicitar-presupuesto')
  assert.match(content.detail, /este navegador/)
  assert.match(content.detail, /no se publican ni sincronizan/)
  assert.match(customerArea.detail, /provisionar cuentas de prueba autorizadas/)
  assert.equal(customerArea.href, undefined)
  assert.equal(accounts.status, 'Muestras locales')
})

test('Control Center distinguishes configured Preview variables from a verified live connection', () => {
  const areas = getAdminControlAreas({ sharedWebQaConfigured: true })
  const qaProject = areas.find(({ title }) => title === 'Proyecto de datos QA')
  const content = areas.find(({ title }) => title === 'Contenidos')
  const account = areas.find(({ title }) => title === 'Área del cliente')

  assert.equal(qaProject.status, 'Preview configurada · Free')
  assert.match(qaProject.detail, /prueba real de RLS siguen pendientes/)
  assert.equal(content.status, 'CMS compartido configurado')
  assert.match(content.detail, /publicación todavía no se ha verificado en red/)
  assert.equal(account.status, 'Preview configurada · sin usuarios')
})
