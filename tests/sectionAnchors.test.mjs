import test from 'node:test'
import assert from 'node:assert/strict'
import { handleSectionAnchor, isSectionAnchor } from '../src/lib/sectionAnchors.mjs'

test('intercepts section anchors and scrolls smoothly by default', () => {
  let prevented = false
  let scrollOptions
  const target = { scrollIntoView: (options) => { scrollOptions = options } }
  const handled = handleSectionAnchor(
    { preventDefault: () => { prevented = true } },
    '#vehicle-configurator-title',
    { getElementById: (id) => id === 'vehicle-configurator-title' ? target : null },
  )

  assert.equal(handled, true)
  assert.equal(prevented, true)
  assert.deepEqual(scrollOptions, { behavior: 'smooth', block: 'start' })
})

test('uses instant scrolling when reduced motion is requested', () => {
  let scrollOptions
  handleSectionAnchor(
    { preventDefault() {} },
    '#home-services-title',
    { getElementById: () => ({ scrollIntoView: (options) => { scrollOptions = options } }) },
    true,
  )
  assert.deepEqual(scrollOptions, { behavior: 'auto', block: 'start' })
})

test('keeps application route hashes untouched', () => {
  let prevented = false
  assert.equal(isSectionAnchor('#/catalogo'), false)
  assert.equal(handleSectionAnchor({ preventDefault: () => { prevented = true } }, '#/catalogo', { getElementById: () => null }), false)
  assert.equal(prevented, false)
})

test('prevents a missing section from becoming a router 404', () => {
  let prevented = false
  assert.equal(handleSectionAnchor({ preventDefault: () => { prevented = true } }, '#missing-section', { getElementById: () => null }), true)
  assert.equal(prevented, true)
})
