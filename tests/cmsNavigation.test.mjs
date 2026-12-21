import assert from 'node:assert/strict'
import test from 'node:test'
import { getCmsRequestedZoneId } from '../src/features/cms/utils/cmsNavigation.mjs'

const zones = [{ id: 'CATALOG_PRODUCTS' }, { id: 'HOME_SERVICES' }]

test('CMS navigation opens the requested existing zone from the hash query', () => {
  assert.equal(getCmsRequestedZoneId('#/admin/content?zone=CATALOG_PRODUCTS', zones), 'CATALOG_PRODUCTS')
  assert.equal(getCmsRequestedZoneId('#/admin/content?zone=HOME_SERVICES&source=nav', zones), 'HOME_SERVICES')
})

test('CMS navigation ignores unknown or absent zone requests', () => {
  assert.equal(getCmsRequestedZoneId('#/admin/content?zone=NOT_A_ZONE', zones), null)
  assert.equal(getCmsRequestedZoneId('#/admin/content', zones), null)
})
