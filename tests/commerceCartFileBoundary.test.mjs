import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const cartSource = await readFile(new URL('../src/pages/Carrito.tsx', import.meta.url), 'utf8')
const checkoutSource = await readFile(new URL('../src/pages/Checkout.tsx', import.meta.url), 'utf8')
const drawerSource = await readFile(new URL('../src/features/cart/components/CartDrawer.tsx', import.meta.url), 'utf8')
const lineSource = await readFile(new URL('../src/features/cart/components/CartLineItem.tsx', import.meta.url), 'utf8')

test('local catalog cart distinguishes stored file references from uploaded files', () => {
  assert.match(cartSource, /carrito conserva la configuración y la referencia del archivo/)
  assert.match(cartSource, /El archivo no se ha subido ni queda disponible para descarga o reenvío/)
  assert.match(cartSource, /registro local de demostración; no hay pedidos comerciales ni cobros/)
  assert.match(lineSource, /Nombre de archivo/)
})

test('local catalog checkout does not claim that artwork files persist or were uploaded', () => {
  assert.match(checkoutSource, /No se sube ni se envía ningún pedido, y no se cobra\./)
  assert.match(checkoutSource, /Vista local de prueba: los datos y la referencia del archivo quedan en este navegador\./)
  assert.doesNotMatch(checkoutSource, /Los archivos y el resumen permanecen en este dispositivo/)
})

test('cart drawer describes file references instead of implying access to stored artwork', () => {
  assert.match(drawerSource, /opciones, referencias de archivo y el total/)
})
