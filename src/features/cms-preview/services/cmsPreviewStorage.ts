import { CMS_MOCK_STORAGE_KEY } from '../../cms/services/cmsStorageConstants'
import { CMS_DOCUMENT_SOURCE_PATHS } from '../../cms/data/cmsDocumentSourcePaths'
import { parseCmsPreviewOverrideMap } from './cmsPreviewOverrideMap.mjs'
import { runtimeConfig } from '../../../config/runtime'

export const CMS_PREVIEW_FLAG_KEY = 'ridaosprint-cms-preview-enabled'
export const CMS_PREVIEW_QUERY_KEY = 'cmsPreview'
export const CMS_PREVIEW_EVENT = 'ridaosprint:cms-preview-toggled'

const knownSourcePaths: ReadonlySet<string> = new Set(Object.values(CMS_DOCUMENT_SOURCE_PATHS))

function getStorage() {
  if (typeof window === 'undefined') {
    return null
  }

  return window.localStorage
}

export function getCmsPreviewEnabledFromStorage() {
  const storage = getStorage()
  if (!storage) {
    return false
  }

  return storage.getItem(CMS_PREVIEW_FLAG_KEY) === '1'
}

export function setCmsPreviewEnabledInStorage(enabled: boolean) {
  const storage = getStorage()
  if (!storage) {
    return
  }

  storage.setItem(CMS_PREVIEW_FLAG_KEY, enabled ? '1' : '0')

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CMS_PREVIEW_EVENT))
  }
}

export function syncCmsPreviewFlagFromQuery() {
  if (typeof window === 'undefined') {
    return null
  }

  const params = new URLSearchParams(window.location.search)
  const value = params.get(CMS_PREVIEW_QUERY_KEY)

  if (value === '1') {
    setCmsPreviewEnabledInStorage(true)
    return true
  }

  if (value === '0') {
    setCmsPreviewEnabledInStorage(false)
    return false
  }

  return null
}

export function getCmsPreviewEnabledFromEnvironment() {
  if (typeof window === 'undefined') {
    return false
  }

  if (runtimeConfig.cmsMode === 'shared') return true

  const params = new URLSearchParams(window.location.search)
  const value = params.get(CMS_PREVIEW_QUERY_KEY)

  if (value === '1') {
    return true
  }

  if (value === '0') {
    return false
  }

  return getCmsPreviewEnabledFromStorage()
}

export function readCmsPreviewOverrideMap() {
  const storage = getStorage()
  if (!storage) {
    return {}
  }

  return parseCmsPreviewOverrideMap(storage.getItem(CMS_MOCK_STORAGE_KEY), knownSourcePaths)
}
