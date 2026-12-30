import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { capFrameSequencePixelRatio } from '../src/lib/frameSequencePolicy.mjs'

const homeSequence = await readFile(new URL('../src/components/home/HomeVehicleScrollSequence.tsx', import.meta.url), 'utf8')

test('cinematic canvas caps mobile DPR separately from desktop DPR', () => {
  assert.equal(capFrameSequencePixelRatio(3, true), 1.35)
  assert.equal(capFrameSequencePixelRatio(3, false), 2)
  assert.equal(capFrameSequencePixelRatio(1, true), 1)
  assert.equal(capFrameSequencePixelRatio(Number.NaN, true), 1)
})

test('home sequence reapplies its mobile pixel budget when the viewport crosses the breakpoint', () => {
  assert.match(homeSequence, /matchMedia\('\(max-width: 767px\)'\)/)
  assert.match(homeSequence, /getFrameSequencePixelRatio\(isMobile\)/)
  assert.match(homeSequence, /mobileViewport\.addEventListener\('change', handleMobileViewportChange\)/)
  assert.match(homeSequence, /mobileViewport\.removeEventListener\('change', handleMobileViewportChange\)/)
})

