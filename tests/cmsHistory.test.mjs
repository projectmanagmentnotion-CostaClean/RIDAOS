import assert from 'node:assert/strict'
import test from 'node:test'
import { appendCmsHistory, CMS_HISTORY_LIMIT } from '../src/features/cms/utils/cmsHistory.mjs'

test('CMS history retains bounded versions per source and does not alter sibling documents', () => {
  const history = { 'content/home.ts': [{ id: 'existing', payload: { title: 'old' } }], 'content/footer.ts': [{ id: 'footer', payload: {} }] }
  const next = appendCmsHistory(history, 'content/home.ts', { id: 'new', payload: { title: 'new' } }, 2)

  assert.deepEqual(next['content/home.ts'].map(({ id }) => id), ['existing', 'new'])
  assert.deepEqual(next['content/footer.ts'], history['content/footer.ts'])
  assert.equal(appendCmsHistory(next, 'content/home.ts', { id: 'third' }, 2)['content/home.ts'].length, 2)
  assert.equal(CMS_HISTORY_LIMIT, 20)
  assert.equal(history['content/home.ts'].length, 1)
})
