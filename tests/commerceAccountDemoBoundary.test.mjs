import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const accountSource = await readFile(new URL('../src/pages/MiCuenta.tsx', import.meta.url), 'utf8')
const demoDataSource = await readFile(new URL('../src/repositories/demoData.ts', import.meta.url), 'utf8')
const orderSource = await readFile(new URL('../src/pages/MisPedidos.tsx', import.meta.url), 'utf8')
const detailSource = await readFile(new URL('../src/pages/DetallePedido.tsx', import.meta.url), 'utf8')
const artworkSource = await readFile(new URL('../src/pages/HistorialArchivos.tsx', import.meta.url), 'utf8')
const orderServiceSource = await readFile(new URL('../src/services/orderService.ts', import.meta.url), 'utf8')

test('Commerce account labels local profile and orders as demonstration data', () => {
  assert.match(accountSource, /Prototipo local: el perfil y los pedidos que ves aquí son datos de demostración/)
  assert.match(accountSource, /Pedidos de demostración/)
  assert.match(accountSource, /no es un historial de pedidos de cliente/)
  assert.match(accountSource, /Empresa declarada/)
  assert.match(accountSource, /customer\.company \|\| 'No declarada'/)
  assert.match(accountSource, /Estado del perfil/)
  assert.match(accountSource, /No verificado/)
  assert.doesNotMatch(accountSource, /Cliente recurrente/)
  assert.doesNotMatch(accountSource, /Tu cuenta queda conectada con el flujo de pedido/)
})

test('Commerce demo identity uses an undeliverable reserved email and no real-looking contact details', () => {
  assert.match(demoDataSource, /Cliente de demostración/)
  assert.match(demoDataSource, /cliente@example\.invalid/)
  assert.match(demoDataSource, /phone: 'No facilitado'/)
  assert.doesNotMatch(demoDataSource, /@[^'\s]+\.(?:com|es|net|org|io)/i)
  assert.doesNotMatch(demoDataSource, /\+34\s*\d{3}\s*\d{3}\s*\d{3}/)
})

test('account navigation opens the order and artwork routes directly and keeps profile and Club anchors', () => {
  assert.match(accountSource, /#\/mi-cuenta\/pedidos/)
  assert.match(accountSource, /#\/mi-cuenta\/archivos/)
  assert.match(accountSource, /#cuenta-perfil/)
  assert.match(accountSource, /#cuenta-club/)
  assert.match(accountSource, /Pedidos y seguimiento/)
  assert.doesNotMatch(accountSource, /Accesos del prototipo/)
  assert.doesNotMatch(accountSource, /label: 'Direcciones'/)
  assert.doesNotMatch(accountSource, /label: 'Facturas'/)
})

test('order and artwork history distinguish demos and do not claim private file access', () => {
  assert.match(orderSource, /Los pedidos de ejemplo solo ilustran esta interfaz; no representan operaciones reales\./)
  assert.match(orderSource, /No hay registros de demostración/)
  assert.match(orderSource, /Este navegador no tiene pedidos locales de ejemplo que mostrar/)
  assert.match(artworkSource, /runtimeConfig\.dataMode === 'mock'/)
  assert.match(artworkSource, /no ofrece una descarga privada del archivo/)
  assert.match(artworkSource, /No hay referencias de archivo/)
  assert.match(artworkSource, /Este entorno no tiene metadatos de arte disponibles para mostrar/)
  assert.doesNotMatch(artworkSource, /Ver pedido relacionado/)
})

test('multi-line order details show every line and reconfigure each product before reorder', () => {
  assert.match(orderSource, /order\.items\.map\(\(item\) =>/)
  assert.match(detailSource, /order\.items\.map\(\(orderItem\) =>/)
  assert.match(detailSource, /Reconfigurar para volver a pedir/)
  assert.match(detailSource, /no reutiliza el total ni adjunta archivos antiguos/)
})

test('local order creation does not infer a company name from a customer name', () => {
  assert.match(orderServiceSource, /source: 'demo_frontend'/)
  assert.doesNotMatch(orderServiceSource, /company:\s*input\.customer\.name/)
})
