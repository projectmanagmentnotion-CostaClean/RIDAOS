import assert from 'node:assert/strict'
import test from 'node:test'
import { focusMainContent } from '../src/lib/skipNavigation.mjs'

test('skip link cancels hash navigation and focuses the main content', () => {
  const calls = []
  const event = { preventDefault: () => calls.push('preventDefault') }
  const mainContent = {
    focus: (options) => calls.push(['focus', options]),
    scrollIntoView: (options) => calls.push(['scrollIntoView', options]),
  }

  focusMainContent(event, mainContent)

  assert.deepEqual(calls, [
    'preventDefault',
    ['focus', { preventScroll: true }],
    ['scrollIntoView', { block: 'start' }],
  ])
})

test('skip link still cancels hash navigation if the main target is missing', () => {
  let prevented = false

  focusMainContent({ preventDefault: () => { prevented = true } }, null)

  assert.equal(prevented, true)
})
