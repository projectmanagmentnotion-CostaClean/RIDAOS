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

test('Commerce semantic text and accent tokens meet AA contrast on every dark surface', () => {
  const readableColor = parseToken(appCss, /--ridaos-neon-pink-readable:\s*(#[\da-f]{6})/i, 'readable brand pink')
  const brandColor = parseToken(brandTokens, /neonPinkReadable:\s*'(#[\da-f]{6})'/i, 'TypeScript readable brand pink')
  assert.equal(brandColor.toLowerCase(), readableColor.toLowerCase())

  const surfaces = [
    parseToken(appCss, /--ridaos-black-soft:\s*(#[\da-f]{6})/i, 'page surface'),
    parseToken(appCss, /--ridaos-graphite:\s*(#[\da-f]{6})/i, 'panel surface'),
    parseToken(appCss, /--ridaos-graphite-soft:\s*(#[\da-f]{6})/i, 'raised panel surface'),
  ]
  const sourceColors = {
    '--ridaos-soft-white': parseToken(appCss, /--ridaos-soft-white:\s*(#[\da-f]{6})/i, 'primary text'),
    '--ridaos-muted': parseToken(appCss, /--ridaos-muted:\s*(#[\da-f]{6})/i, 'secondary text'),
    '--ridaos-neon-green': parseToken(appCss, /--ridaos-neon-green:\s*(#[\da-f]{6})/i, 'action accent'),
    '--ridaos-cyan': parseToken(appCss, /--ridaos-cyan:\s*(#[\da-f]{6})/i, 'information accent'),
    '--ridaos-neon-pink-readable': readableColor,
  }
  const semanticTextTokens = [
    '--commerce-text-primary',
    '--commerce-text-secondary',
    '--commerce-text-subtle',
    '--commerce-accent-action',
    '--commerce-accent-information',
    '--commerce-accent-editorial',
  ]

  for (const token of semanticTextTokens) {
    const sourceToken = parseToken(commerceTokens, new RegExp(`${token}:\\s*var\\((--[\\w-]+)\\)`), token)
    const color = sourceColors[sourceToken]
    assert.ok(color, `${token} must point to a known contrast-tested color token`)
    for (const surface of surfaces) {
      assert.ok(contrastRatio(color, surface) >= 4.5, `${token} fails AA on ${surface}`)
    }
  }

  const graphicPink = sourceColors['--ridaos-neon-pink-readable']
  const decorativePink = parseToken(appCss, /--ridaos-neon-pink:\s*(#[\da-f]{6})/i, 'decorative pink')
  assert.notEqual(graphicPink, decorativePink)
  assert.match(commerceTokens, /--commerce-accent-editorial-graphic:\s*var\(--ridaos-neon-pink\)/i)
  assert.match(appCss, /\.ridaos-nav__panel-link-title small\s*\{[^}]*color:\s*var\(--commerce-accent-editorial/i)

  const minimumBadgeRatio = Math.min(...surfaces.map((surface) => {
    const tintedBadgeSurface = blend(decorativePink, surface, 0.12)
    return contrastRatio(graphicPink, tintedBadgeSurface)
  }))
  assert.ok(minimumBadgeRatio >= 4.5, `Expected badge contrast of at least 4.5:1, received ${minimumBadgeRatio.toFixed(2)}:1`)
})

