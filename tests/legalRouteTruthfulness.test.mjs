import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const legalRoute = await readFile(new URL('../src/pages/Legal.tsx', import.meta.url), 'utf8')

test('public legal route does not publish unapproved generic commercial terms', () => {
  assert.doesNotMatch(legalRoute, /CommercialNotice|TrustGrid/)
  assert.match(legalRoute, /precio y opciones de entrega en el configurador/)
  assert.match(legalRoute, /incluye IVA/)
  assert.match(legalRoute, /borrador local/)
  assert.match(legalRoute, /no lo envía ni confirma un pedido, precio, disponibilidad, fabricación o pago/)
})
