import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const source = (path) => readFile(new URL('../' + path, import.meta.url), 'utf8')

test('editorial cards use dedicated concepts without decorative codes', async () => {
  const home = await source('src/features/home/HomeServicesSection.tsx')
  const editorial = await source('src/features/service-editorials/ServiceEditorialPage.tsx')
  const editorialContent = await source('src/content/serviceEditorials.ts')
  for (const asset of ['graphic-design-studio-concept-r01.svg', 'large-format-banner-concept-r01.svg', 'storefront-glass-concept-r01.svg']) {
    assert.ok(home.includes(asset))
    assert.ok(editorialContent.includes(asset))
  }
  assert.doesNotMatch(home, /home-service-card__visual-code|home-service-card__number/)
  assert.match(editorialContent, /baseVisualSrc: '\/assets\/editorial\/storefronts\/storefront-glass-neutral-r01\.svg'/)
  assert.match(editorial, /conceptView === 'base' && content\.baseVisualSrc/)
})

test('native cursor is preserved for forms and checkout and custom hover stays small', async () => {
  const cursor = await source('src/components/system/PremiumCursor.tsx')
  const styles = await source('src/index.css')
  assert.match(cursor, /NATIVE_CURSOR_SELECTOR = 'form, input, textarea, select/)
  assert.match(cursor, /target\.closest\(NATIVE_CURSOR_SELECTOR\)/)
  assert.match(cursor, /width: nextInterest \? 20 : 11/)
  assert.match(styles, /cursor: revert !important/)
  assert.match(styles, /\(pointer: coarse\), \(prefers-reduced-motion: reduce\)/)
})
