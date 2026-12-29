import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const ordersSource = await readFile(new URL('../src/pages/MisPedidos.tsx', import.meta.url), 'utf8')
const ordersCss = await readFile(new URL('../src/pages/DtiOrders.css', import.meta.url), 'utf8')

test('mobile order history keeps example data truthful and summarizes each card compactly', () => {
  assert.match(ordersSource, /Seguimiento de pedidos\./)
  assert.match(ordersSource, /Los pedidos de ejemplo solo ilustran esta interfaz; no representan operaciones reales\./)
  assert.match(ordersCss, /@media \(max-width: 760px\)[\s\S]*?\.dti-orders-page \.order-card-head\s*\{[^}]*flex-direction:\s*row/)
  assert.match(ordersCss, /\.dti-orders-page \.order-meta-grid\s*\{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/)
  assert.match(ordersCss, /\.dti-orders-page \.order-meta-grid p\s*\{[^}]*margin:\s*0/)
  assert.match(ordersCss, /\.dti-orders-page \.order-card \.status-badge\s*\{[^}]*letter-spacing:\s*\.04em/)
})

