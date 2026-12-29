import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const panel = await readFile(new URL('../src/features/account/components/CommerceAccountOrdersPanel.tsx', import.meta.url), 'utf8')
const ordersPage = await readFile(new URL('../src/pages/MisPedidos.tsx', import.meta.url), 'utf8')
const repository = await readFile(new URL('../src/infrastructure/supabase/auth.supabaseRepository.ts', import.meta.url), 'utf8')
const authInterface = await readFile(new URL('../src/domain/auth/auth.repository.ts', import.meta.url), 'utf8')

test('QA account order UI reads only through an authenticated client and keeps demo data separated', () => {
  assert.match(panel, /runtimeConfig\.commerceOrderStatusMode !== 'qa'/)
  assert.match(panel, /repository\.getAccessToken\(\)/)
  assert.match(panel, /client\.listOrders\(\{ authorization: `Bearer \$\{accessToken\}` \}\)/)
  assert.match(panel, /client\.getOrder\(\{ orderId, authorization: `Bearer \$\{accessToken\}` \}\)/)
  assert.match(panel, /No se muestran datos de demostración en su lugar/)
  assert.match(ordersPage, /runtimeConfig\.commerceOrderStatusMode === 'qa'/)
  assert.match(ordersPage, /<CommerceAccountOrdersPanel \/>/)
  assert.match(authInterface, /getAccessToken\(\): Promise<string \| null>/)
  assert.match(repository, /data\.session\?\.access_token \?\? null/)
})

test('QA account order UI requests a fresh ownership-checked artwork URL only on explicit action', () => {
  assert.match(panel, /createCommerceArtworkAccessClient/)
  assert.match(panel, /client\.downloadFile\(\{ orderId, versionId, authorization:/)
  assert.match(panel, /client\.acceptReference\(\{ orderId, versionId, idempotencyKey: versionId, authorization:/)
  assert.match(panel, /aria-label=\{`Descargar versión/)
  assert.match(panel, /window\.URL\.createObjectURL\(blob\)/)
  assert.doesNotMatch(panel, /customer\.email|customer_name|guestAccessToken|storagePath|shippingAddress/)
  assert.match(panel, /El acceso firmado es temporal/)
})
