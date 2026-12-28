import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { canQueryArtworkHistory } from '../src/features/account/artworkHistoryAccess.mjs'

const historyPage = await readFile(new URL('../src/pages/HistorialArchivos.tsx', import.meta.url), 'utf8')

test('artwork history only queries the local demo repository without verified server ownership', () => {
  assert.equal(canQueryArtworkHistory('mock'), true)
  assert.equal(canQueryArtworkHistory('supabase'), false)
  assert.match(historyPage, /if \(!canLoadHistory\) return/)
  assert.match(historyPage, /todavía no se verifica la titularidad de la sesión\. No se consultaron archivos\./)
  assert.match(historyPage, /canLoadHistory && !loading && !uiError && files\.length === 0/)
})
