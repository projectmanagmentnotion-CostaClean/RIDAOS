import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { createCommerceDtiRepeatHref, readCommerceDtiRepeatMeters } from '../src/features/account/commerceDtiRepeat.mjs'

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
  assert.match(panel, /<CommerceOrderProgress status=\{order\.status\} \/>/)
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

test('DTI repeat links carry only a valid meter configuration and reject unsafe query data', () => {
  assert.equal(createCommerceDtiRepeatHref(1.5), '#/producto/dti-por-metro?repeatMeters=1.5')
  assert.equal(readCommerceDtiRepeatMeters('#/producto/dti-por-metro?repeatMeters=1.5'), 1.5)
  assert.equal(readCommerceDtiRepeatMeters('#/producto/dti-por-metro?repeatMeters=10'), 10)
  assert.equal(readCommerceDtiRepeatMeters('#/producto/dti-por-metro?repeatMeters=10.1'), null)
  assert.equal(readCommerceDtiRepeatMeters('#/producto/dti-por-metro?repeatMeters=0.9'), null)
  assert.equal(readCommerceDtiRepeatMeters('#/producto/dti-por-metro?repeatMeters=1&repeatMeters=2'), null)
  assert.equal(readCommerceDtiRepeatMeters('#/mi-cuenta/pedidos?repeatMeters=1.5'), null)
  assert.equal(readCommerceDtiRepeatMeters('#/producto/dti-por-metro?repeatMeters=1.55'), null)
})

test('Sticker repeat is shown only when its current configurator is published', () => {
  assert.match(panel, /isPublicationRouteAllowed\(PUBLICATION_ROUTE_BY_KEY\.productPegatinas, publicationPolicy\)/)
  assert.match(panel, /createCommerceStickerRepeatHref\(line\.configuration\)/)
  assert.match(panel, /Se precargan las opciones disponibles/)
})
