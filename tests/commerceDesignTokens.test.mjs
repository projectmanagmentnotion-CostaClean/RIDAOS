import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const tokenSource = await readFile(new URL('../src/styles/commerceTokens.css', import.meta.url), 'utf8')
const appSource = await readFile(new URL('../src/App.css', import.meta.url), 'utf8')
const styleSource = `${tokenSource}\n${appSource}`

function colorToken(name, seen = new Set()) {
  assert.equal(seen.has(name), false, `cyclic color token ${name}`)
  seen.add(name)
  const declaration = styleSource.match(new RegExp(`${name}:\\s*([^;]+);`))
  assert.ok(declaration, `missing token ${name}`)
  const value = declaration[1].trim()
  if (value.startsWith('var(')) return colorToken(value.slice(4, -1).trim(), seen)
  assert.match(value, /^#[\da-f]{6}$/i, `${name} must resolve to a six-digit hex color`)
  return value
}

function relativeLuminance(hex) {
  const channels = hex.slice(1).match(/.{2}/g).map((part) => parseInt(part, 16) / 255)
  const linear = channels.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
  return (0.2126 * linear[0]) + (0.7152 * linear[1]) + (0.0722 * linear[2])
}

function contrastRatio(foreground, background) {
  const values = [relativeLuminance(foreground), relativeLuminance(background)].sort((a, b) => b - a)
  return (values[0] + 0.05) / (values[1] + 0.05)
}

test('Commerce V2 exposes the shared typography, layout, focus, motion, and layer scales', () => {
  for (const token of [
    '--commerce-font-body', '--commerce-font-display', '--commerce-heading-md', '--commerce-reading-width',
    '--commerce-min-target', '--commerce-space-10', '--commerce-focus-ring', '--commerce-motion-standard',
    '--commerce-layer-overlay', '--commerce-layer-toast',
  ]) assert.match(tokenSource, new RegExp(`${token}:`), `missing ${token}`)
})

test('Commerce text meets WCAG AA contrast on page and raised panel surfaces', () => {
  const foregrounds = ['--commerce-text-primary', '--commerce-text-secondary', '--commerce-text-subtle']
  const backgrounds = ['--commerce-surface-page', '--commerce-surface-panel', '--commerce-surface-panel-raised']
  for (const foregroundToken of foregrounds) {
    for (const backgroundToken of backgrounds) {
      const ratio = contrastRatio(colorToken(foregroundToken), colorToken(backgroundToken))
      assert.ok(ratio >= 4.5, `${foregroundToken} on ${backgroundToken} is ${ratio.toFixed(2)}:1`)
    }
  }
})

test('the legacy low-contrast subtle primitive is not used for essential commerce copy', () => {
  assert.doesNotMatch(tokenSource, /--commerce-text-(?:primary|secondary|subtle):\s*var\(--ridaos-subtle\)/)
  assert.match(appSource, /--ridaos-subtle:\s*#706b66/i)
})

test('reduced motion disables shared Commerce V2 motion durations', () => {
  assert.match(tokenSource, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*--commerce-motion-fast:\s*0ms[\s\S]*--commerce-motion-standard:\s*0ms[\s\S]*--commerce-motion-slow:\s*0ms/)
})
