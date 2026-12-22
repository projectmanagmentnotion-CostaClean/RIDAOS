import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { CMS_MOCK_STORAGE_EVENT } from '../../cms/services/cmsStorageConstants'
import type { CmsPreviewContextValue } from '../types/cmsPreview'
import { CmsPreviewContext } from './CmsPreviewContext'
import { runtimeConfig } from '../../../config/runtime'
import { webQaRequest } from '../../../infrastructure/supabase/webQaRestClient'
import {
  CMS_PREVIEW_EVENT,
  getCmsPreviewEnabledFromEnvironment,
  getCmsPreviewEnabledFromStorage,
  readCmsPreviewOverrideMap,
  setCmsPreviewEnabledInStorage,
  syncCmsPreviewFlagFromQuery,
} from '../services/cmsPreviewStorage'

type CmsPreviewProviderProps = {
  children: ReactNode
}

export function CmsPreviewProvider({ children }: CmsPreviewProviderProps) {
  const sharedMode = runtimeConfig.cmsMode === 'shared'
  const [enabled, setEnabledState] = useState(() => getCmsPreviewEnabledFromEnvironment())
  const [localDocuments, setLocalDocuments] = useState<Record<string, unknown>>(() =>
    !sharedMode && getCmsPreviewEnabledFromStorage() ? readCmsPreviewOverrideMap() : {},
  )
  const [publishedDocuments, setPublishedDocuments] = useState<Record<string, unknown>>({})
  const [isHydrated, setIsHydrated] = useState(() => typeof window !== 'undefined')

  const handleStorageUpdate = useCallback(() => {
    const localEnabled = !sharedMode && getCmsPreviewEnabledFromStorage()
    setEnabledState(sharedMode || localEnabled)
    setLocalDocuments(localEnabled ? readCmsPreviewOverrideMap() : {})
  }, [sharedMode])

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    syncCmsPreviewFlagFromQuery()

    const hydrateLocal = () => {
      const localEnabled = !sharedMode && getCmsPreviewEnabledFromStorage()
      const nextEnabled = sharedMode || localEnabled
      setEnabledState(nextEnabled)
      setLocalDocuments(localEnabled ? readCmsPreviewOverrideMap() : {})
      setIsHydrated(true)
    }

    hydrateLocal()
    if (sharedMode) {
      const params = new URLSearchParams({ select: 'source_path,payload', status: 'eq.published', order: 'source_path.asc' })
      void webQaRequest<Array<{ source_path: string; payload: unknown }>>(`/rest/v1/web_content_documents?${params}`)
        .then((rows) => setPublishedDocuments(Object.fromEntries(rows.map((row) => [row.source_path, row.payload]))))
        .catch(() => setPublishedDocuments({}))
    }

    window.addEventListener(CMS_PREVIEW_EVENT, handleStorageUpdate)
    window.addEventListener(CMS_MOCK_STORAGE_EVENT, handleStorageUpdate)
    window.addEventListener('storage', handleStorageUpdate)

    return () => {
      window.removeEventListener(CMS_PREVIEW_EVENT, handleStorageUpdate)
      window.removeEventListener(CMS_MOCK_STORAGE_EVENT, handleStorageUpdate)
      window.removeEventListener('storage', handleStorageUpdate)
    }
  }, [handleStorageUpdate, sharedMode])

  const setEnabled = useCallback((nextEnabled: boolean) => {
    if (sharedMode) {
      setEnabledState(true)
      return
    }
    setCmsPreviewEnabledInStorage(nextEnabled)
    setEnabledState(nextEnabled)
    setLocalDocuments(nextEnabled ? readCmsPreviewOverrideMap() : {})
  }, [sharedMode])

  const documents = useMemo(() => ({ ...publishedDocuments, ...localDocuments }), [localDocuments, publishedDocuments])

  const value = useMemo<CmsPreviewContextValue>(
    () => ({
      enabled,
      setEnabled,
      documents,
      isHydrated,
    }),
    [documents, enabled, isHydrated, setEnabled],
  )

  return <CmsPreviewContext.Provider value={value}>{children}</CmsPreviewContext.Provider>
}
