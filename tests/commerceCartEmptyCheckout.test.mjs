import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const cart = await readFile(new URL('../src/pages/Carrito.tsx', import.meta.url), 'utf8')

test('empty cart exposes a disabled checkout button instead of a self-link', () => {
  assert.match(cart, /items\.length === 0 \? \([\s\S]*?<button[\s\S]*?disabled[\s\S]*?Continuar al checkout[\s\S]*?<\/button>/)
  assert.doesNotMatch(cart, /href=\{items\.length === 0 \? publicRoutes\.carrito/)
})

test('non-empty cart has an explicit route to checkout', () => {
  assert.match(cart, /\) : \([\s\S]*?<a[\s\S]*?href=\{publicRoutes\.checkout\}/)
})
