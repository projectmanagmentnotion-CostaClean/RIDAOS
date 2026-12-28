import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const component = await readFile(new URL('../src/features/cart/components/QuantityStepper.tsx', import.meta.url), 'utf8')
const styles = await readFile(new URL('../src/App.css', import.meta.url), 'utf8')

test('quantity stepper names its actions and announces updated quantity accessibly', () => {
  assert.match(component, /role="group"/)
  assert.match(component, /aria-label="Aumentar cantidad"/)
  assert.match(component, /aria-label={`Reducir cantidad/)
  assert.match(component, /aria-live="polite"/)
})

test('quantity stepper prevents decrement below minimum and has a 44px target', () => {
  assert.match(component, /disabled=\{value <= min\}/)
  assert.match(styles, /\.quantity-stepper__button\s*\{[^}]*min-height:\s*var\(--commerce-min-target, 44px\)/)
  assert.match(styles, /\.quantity-stepper__value\s*\{[^}]*min-height:\s*var\(--commerce-min-target, 44px\)/)
})
