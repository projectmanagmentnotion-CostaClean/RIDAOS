import assert from 'node:assert/strict'
import test from 'node:test'
import { ADMIN_HOME, ADMIN_NAVIGATION, isAdminNavigationItemActive } from '../src/admin/navigation/adminNavigation.mjs'

const existingRoutes = new Set([
  '#/admin',
  '#/admin/operations',
  '#/admin/orders',
  '#/admin/content',
  '#/admin/reporting',
  '#/admin/accounts',
  '#/admin/service',
  '#/admin/uploads',
  '#/admin/customers',
  '#/admin/production',
])

test('admin navigation uses the approved ecommerce and Web Control Center groups', () => {
  assert.deepEqual(ADMIN_NAVIGATION.map(({ label }) => label), [
    'Ecommerce', 'Contenido', 'Control Center', 'Otras muestras existentes',
  ])
  assert.equal(ADMIN_HOME.label, 'Inicio')
})

test('only existing routes are links; unfinished areas are explicitly planned text', () => {
  const items = ADMIN_NAVIGATION.flatMap(({ items: groupItems }) => groupItems)
  const linkedRoutes = items.filter(({ href }) => href).map(({ href }) => href.split('?')[0])
  const planned = items.filter(({ status }) => status === 'planned')

  assert.ok(linkedRoutes.every((href) => existingRoutes.has(href)))
  assert.ok(planned.length > 0)
  assert.ok(planned.every(({ href }) => href === undefined))
  assert.ok(items.filter(({ href }) => href).every(({ status }) => status === 'demo' || status === 'local'))
  const products = items.find(({ label }) => label === 'Productos')
  assert.equal(products?.href, '#/admin/content?zone=CATALOG_PRODUCTS')
  assert.equal(products?.status, 'local')
  const services = items.find(({ label }) => label === 'Servicios')
  assert.equal(services?.href, '#/admin/content?zone=SERVICE_EDITORIALS')
  assert.equal(services?.status, 'local')
  const seo = items.find(({ label }) => label === 'SEO y analítica')
  assert.equal(seo?.href, '#/admin/content?zone=SEO_META')
  assert.equal(seo?.status, 'local')
})

test('nested order detail routes keep their parent navigation item active', () => {
  assert.equal(isAdminNavigationItemActive('#/admin', '#/admin'), true)
  assert.equal(isAdminNavigationItemActive('#/admin', '#/admin/orders'), false)
  assert.equal(isAdminNavigationItemActive('#/admin/orders', '#/admin/orders'), true)
  assert.equal(isAdminNavigationItemActive('#/admin/orders', '#/admin/orders/RP-24031'), true)
  assert.equal(isAdminNavigationItemActive('#/admin/orders', '#/admin/content'), false)
})

test('content zone navigation activates only the selected product, service, or SEO destination', () => {
  const products = '#/admin/content?zone=CATALOG_PRODUCTS'
  const services = '#/admin/content?zone=SERVICE_EDITORIALS'
  const seo = '#/admin/content?zone=SEO_META'

  assert.equal(isAdminNavigationItemActive(products, '#/admin/content?zone=CATALOG_PRODUCTS'), true)
  assert.equal(isAdminNavigationItemActive(services, '#/admin/content?zone=CATALOG_PRODUCTS'), false)
  assert.equal(isAdminNavigationItemActive(seo, '#/admin/content?zone=CATALOG_PRODUCTS'), false)
  assert.equal(isAdminNavigationItemActive('#/admin/content', '#/admin/content?zone=CATALOG_PRODUCTS'), false)
  assert.equal(isAdminNavigationItemActive('#/admin/content', '#/admin/content?zone=CATALOG_FILTERS'), true)
  assert.equal(isAdminNavigationItemActive('#/admin/content', '#/admin/content?zone=UNKNOWN_ZONE'), true)
  assert.equal(isAdminNavigationItemActive('#/admin/content', '#/admin/content'), true)
  assert.equal(isAdminNavigationItemActive(services, '#/admin/content?zone=SERVICE_EDITORIALS&search=wrapping'), true)
})

test('the legacy operations sample stays available without occupying Control Center home', () => {
  const operations = ADMIN_NAVIGATION.flatMap(({ items }) => items).find(({ href }) => href === '#/admin/operations')

  assert.equal(operations?.label, 'Dashboard de operaciones')
  assert.equal(operations?.status, 'demo')
  assert.equal(isAdminNavigationItemActive('#/admin', '#/admin/operations'), false)
  assert.equal(isAdminNavigationItemActive('#/admin/operations', '#/admin/operations'), true)
})

