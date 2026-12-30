import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { getCommerceOrderProgress } from '../src/features/account/commerceOrderProgress.mjs'

const component = await readFile(new URL('../src/features/account/components/CommerceOrderProgress.tsx', import.meta.url), 'utf8')
const styles = await readFile(new URL('../src/features/account/components/CommerceAccountOrdersPanel.css', import.meta.url), 'utf8')

test('Commerce order progress maps only known server states to the current customer-facing stage', () => {
  assert.deepEqual(getCommerceOrderProgress('awaiting_artwork'), {
    kind: 'active', activeIndex: 0, activeLabel: 'Solicitud', steps: ['Solicitud', 'Revisión', 'Pago', 'Producción', 'Cierre'],
  })
  assert.equal(getCommerceOrderProgress('awaiting_review').activeLabel, 'Revisión')
  assert.equal(getCommerceOrderProgress('awaiting_payment').activeLabel, 'Pago')
  assert.equal(getCommerceOrderProgress('paid').activeIndex, 2)
  assert.equal(getCommerceOrderProgress('in_production').activeLabel, 'Producción')
  assert.equal(getCommerceOrderProgress('completed').activeLabel, 'Cierre')
  assert.deepEqual(getCommerceOrderProgress('cancelled'), { kind: 'cancelled', label: 'Pedido cancelado' })
  assert.deepEqual(getCommerceOrderProgress('unknown'), { kind: 'unknown', label: 'Estado pendiente de revisión' })
})

test('Commerce order progress exposes a labelled, keyboard-neutral current step without dates or delivery claims', () => {
  assert.match(component, /aria-label=\{`Seguimiento del pedido · etapa \$\{progress\.activeLabel\}`\}/)
  assert.match(component, /aria-current=\{index === progress\.activeIndex \? 'step' : undefined\}/)
  assert.doesNotMatch(component, /fecha estimada|tracking|entrega prevista/i)
})

test('Commerce order progress keeps mobile stage labels at a readable compact size', () => {
  assert.match(styles, /@media \\(max-width: 520px\\)[\\s\\S]*?\\.commerce-order-progress li\\s*\\{[^}]*font-size:\\s*\\.7rem/)
})
