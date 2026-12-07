import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const root = new URL('../src/', import.meta.url)
const serviceSource = await readFile(new URL('features/service-editorials/ServiceEditorialPage.tsx', root), 'utf8')
const serviceStyles = await readFile(new URL('features/service-editorials/serviceEditorial.css', root), 'utf8')
const neonSource = await readFile(new URL('features/products/product-detail/sections/NeonLightingStudySection.tsx', root), 'utf8')
const neonStyles = await readFile(new URL('features/products/product-detail/sections/neonLightingStudy.css', root), 'utf8')
const scrollMotion = await readFile(new URL('features/motion/scrollMotion.ts', root), 'utf8')

test('PPF visual zone follows the selected conceptual interest and keeps the disclosure', () => {
  assert.match(serviceSource, /data-zone=\{content\.composition === 'precision' \? selected \?\? 'none' : undefined\}/)
  assert.match(serviceSource, /Las zonas son referencias para la conversación/)
  assert.match(serviceStyles, /data-zone='Zona frontal'.*service-concept__zone--front/)
  assert.match(serviceStyles, /data-zone='Zona lateral'.*service-concept__zone--lateral/)
})

test('neon ambient study is manual, labeled conceptual, and announces the active mode', () => {
  assert.match(neonSource, /aria-pressed=\{scene === 'day'\}/)
  assert.match(neonSource, /aria-pressed=\{scene === 'night'\}/)
  assert.match(neonSource, /simulación no representa un rótulo, una instalación ni una prestación real/i)
  assert.match(neonStyles, /prefers-reduced-motion: reduce/)
})

test('shared scroll reveals stay within the 620 ms editorial motion ceiling', () => {
  const durations = [...scrollMotion.matchAll(/duration:\s*0\.(\d+)/g)].map((match) => Number(`0.${match[1]}`))
  assert.ok(durations.length >= 5)
  assert.ok(durations.every((duration) => duration <= 0.62), `Found durations above 620 ms: ${durations.filter((duration) => duration > 0.62).join(', ')}`)
})
