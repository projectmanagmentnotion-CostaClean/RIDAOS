import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const appCss = await readFile(new URL('../src/App.css', import.meta.url), 'utf8')
const commerceTokens = await readFile(new URL('../src/styles/commerceTokens.css', import.meta.url), 'utf8')
const brandTokens = await readFile(new URL('../src/features/brand/brandTokens.ts', import.meta.url), 'utf8')

function parseToken(source, expression, tokenName) {
  const value = source.match(expression)?.[1]
  assert.ok(value, `Expected ${tokenName} token to exist`)
  return value
}

function parseHex(value) {
  return value.match(/[0-9a-f]{2}/gi).map((channel) => Number.parseInt(channel, 16))
}

function toHex(channels) {
  return `#${channels.map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('')}`
}

function luminance(value) {
  const [red, green, blue] = parseHex(value).map((channel) => channel / 255).map((channel) => (
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  ))
  return (0.2126 * red) + (0.7152 * green) + (0.0722 * blue)
}

function contrastRatio(first, second) {
  const values = [luminance(first), luminance(second)].sort((left, right) => right - left)
  return (values[0] + 0.05) / (values[1] + 0.05)
}

function blend(foreground, background, opacity) {
  const top = parseHex(foreground)
  const bottom = parseHex(background)
  return toHex(top.map((channel, index) => (channel * opacity) + (bottom[index] * (1 - opacity))))
}

test('editorial pink badge text meets AA normal-text contrast on every commerce surface', () => {
  const readableColor = parseToken(appCss, /--ridaos-neon-pink-readable:\s*(#[\da-f]{6})/i, 'readable brand pink')
  const brandColor = parseToken(brandTokens, /neonPinkReadable:\s*'(#[\da-f]{6})'/i, 'TypeScript readable brand pink')
  assert.equal(brandColor.toLowerCase(), readableColor.toLowerCase())
  assert.match(commerceTokens, /--commerce-accent-editorial-readable:\s*var\(--ridaos-neon-pink-readable\)/i)
  assert.match(appCss, /\.ridaos-nav__panel-link-title small\s*\{[^}]*color:\s*var\(--commerce-accent-editorial-readable/i)

  const surfaces = ['#090a0b', '#181a1d', '#202327']
  const minimumRatio = Math.min(...surfaces.map((surface) => {
    const tintedBadgeSurface = blend('#f014d8', surface, 0.12)
    return contrastRatio(readableColor, tintedBadgeSurface)
  }))

  assert.ok(minimumRatio >= 4.5, `Expected at least 4.5:1, received ${minimumRatio.toFixed(2)}:1`)
})

