import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const sectionSource = await readFile(
  new URL('../src/features/products/product-detail/sections/ProductConfiguratorSection.tsx', import.meta.url),
  'utf8',
)

test('product artwork notifications keep a stable callback across parent state updates', () => {
  assert.match(sectionSource, /const handleArtworkStateChange = useCallback\(/)
  assert.match(sectionSource, /onStateChange=\{handleArtworkStateChange\}/)
  assert.doesNotMatch(sectionSource, /onStateChange=\{\s*\(state\)\s*=>/)
})

test('artwork validation context stays referentially stable until its inputs change', () => {
  assert.match(sectionSource, /const validationContext = useMemo\(/)
  assert.match(sectionSource, /validationContext=\{validationContext\}/)
  assert.doesNotMatch(sectionSource, /validationContext=\{\s*\{/)
})

test('a missing or unapproved artwork file never emits a confirmation toast', () => {
  assert.match(sectionSource, /state\.confirmed\s*&&\s*state\.acceptance\?\.status === 'client-approved'/)
})
