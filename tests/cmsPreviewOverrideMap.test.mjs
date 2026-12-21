import test from 'node:test'
import assert from 'node:assert/strict'
import { parseCmsPreviewOverrideMap } from '../src/features/cms-preview/services/cmsPreviewOverrideMap.mjs'

const knownSourcePaths = new Set(['src/catalog/catalogMock.ts', 'src/content/homeContent.ts'])

test('CMS preview reads version 2 local overrides written by the current repository', () => {
  const raw = JSON.stringify({
    version: 2,
    overrides: {
      catalog: {
        sourcePath: 'src/catalog/catalogMock.ts',
        payload: { editableCatalogProducts: [{ id: 'dtf-metro', name: 'Borrador local' }] },
        updatedAt: '2026-12-21T11:00:00.000Z',
      },
      unknown: {
        sourcePath: 'src/unrecognized.ts',
        payload: { private: true },
        updatedAt: '2026-12-21T11:00:00.000Z',
      },
    },
    history: { catalog: [] },
  })

  assert.deepEqual(parseCmsPreviewOverrideMap(raw, knownSourcePaths), {
    'src/catalog/catalogMock.ts': { editableCatalogProducts: [{ id: 'dtf-metro', name: 'Borrador local' }] },
  })
})

test('CMS preview remains compatible with version 1 local overrides', () => {
  const raw = JSON.stringify({
    version: 1,
    overrides: {
      home: { sourcePath: 'src/content/homeContent.ts', payload: { homeHeroContent: { title: 'Borrador antiguo' } } },
    },
  })

  assert.deepEqual(parseCmsPreviewOverrideMap(raw, knownSourcePaths), {
    'src/content/homeContent.ts': { homeHeroContent: { title: 'Borrador antiguo' } },
  })
})

test('CMS preview rejects malformed, unsupported and non-object stored state', () => {
  for (const raw of [null, 'not-json', JSON.stringify({ version: 3, overrides: {} }), JSON.stringify({ version: 2, overrides: [] })]) {
    assert.deepEqual(parseCmsPreviewOverrideMap(raw, knownSourcePaths), {})
  }
})
