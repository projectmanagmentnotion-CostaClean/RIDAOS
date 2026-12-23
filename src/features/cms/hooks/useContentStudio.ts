import { useCallback, useEffect, useMemo, useState } from 'react'
import type { CmsDocument, CmsDocumentType, CmsHistoryRevision, CmsSnapshot, CmsZoneView } from '../types/cms'
import { mockContentRepository } from '../services/mockContentRepository'
import { futureSupabaseContentRepository } from '../services/futureSupabaseContentRepository'
import { runtimeConfig } from '../../../config/runtime'
import { cloneCmsPayload, stringifyCmsPayload } from '../utils/cmsSerialization'
import { getCmsZonePayload, mergeCmsZonePayload } from '../utils/cmsZonePayload.mjs'
import { CMS_SNAPSHOT_MAX_BYTES } from '../utils/cmsValidation.mjs'
import { getCmsRequestedZoneId } from '../utils/cmsNavigation.mjs'

type DraftState = {
  sourcePath: string | null
  payload: unknown
  rawJson: string
}

const contentRepository = runtimeConfig.cmsMode === 'shared'
  ? futureSupabaseContentRepository
  : mockContentRepository

type UseContentStudioState = {
  allZones: CmsZoneView[]
  zones: CmsZoneView[]
  documents: CmsDocument[]
  search: string
  filter: CmsDocumentType | 'all'
  selectedZoneId: string | null
  selectedZone: CmsZoneView | null
  selectedDocument: CmsDocument | null
  documentHistory: CmsHistoryRevision[]
  draftPayload: unknown
  rawJson: string
  statusMessage: string
  isLoading: boolean
  hasUnsavedChanges: boolean
  reload: () => Promise<{ zones: CmsZoneView[]; documents: CmsDocument[] }>
  setSearch: (value: string) => void
  setFilter: (value: CmsDocumentType | 'all') => void
  setSelectedZoneId: (value: string) => void
  setDraftPayload: (value: unknown) => void
  setRawJson: (value: string) => void
  saveDocument: () => Promise<void>
  publishDocument: () => Promise<void>
  resetDocument: () => Promise<void>
  restoreDocumentRevision: (revisionId: string) => Promise<void>
  resetAll: () => Promise<void>
  exportSnapshot: () => Promise<void>
  importSnapshot: (file: File) => Promise<void>
  applyRawJson: () => void
}

async function loadStudioState() {
  const [zones, documents] = await Promise.all([
    contentRepository.getZones(),
    contentRepository.getDocuments(),
  ])

  return { zones, documents }
}

function buildDraftFromDocument(document: CmsDocument | null): DraftState {
  if (!document) {
    return {
      sourcePath: null,
      payload: null,
      rawJson: '',
    }
  }

  const payload = cloneCmsPayload(document.payload)

  return {
    sourcePath: document.sourcePath,
    payload,
    rawJson: stringifyCmsPayload(payload),
  }
}

const initialStudioState = await loadStudioState().catch(async () => ({
  zones: await mockContentRepository.getZones(),
  documents: await mockContentRepository.getDocuments(),
}))
const initialZoneId =
  getCmsRequestedZoneId(
    typeof window === 'undefined' ? '' : window.location.hash,
    initialStudioState.zones,
  ) ?? initialStudioState.zones[0]?.id ?? null

export function useContentStudio(): UseContentStudioState {
  const [allZones, setAllZones] = useState<CmsZoneView[]>(initialStudioState.zones)
  const [documents, setDocuments] = useState<CmsDocument[]>(initialStudioState.documents)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<CmsDocumentType | 'all'>('all')
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(initialZoneId)
  const [statusMessage, setStatusMessage] = useState('Edicion local activa.')
  const [documentHistoryState, setDocumentHistoryState] = useState<{ sourcePath: string | null; revisions: CmsHistoryRevision[] }>({ sourcePath: null, revisions: [] })
  const [draftState, setDraftState] = useState<DraftState>(() => {
    const firstDocument = initialStudioState.documents.find((document) =>
      document.zoneIds.includes(initialZoneId ?? ''),
    ) ?? null

    return buildDraftFromDocument(firstDocument)
  })

  const zones = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    return allZones.filter((zone) => {
      const matchesFilter = filter === 'all' || zone.type === filter
      const matchesSearch =
        normalizedSearch.length === 0 ||
        zone.id.toLowerCase().includes(normalizedSearch) ||
        zone.label.toLowerCase().includes(normalizedSearch) ||
        zone.description.toLowerCase().includes(normalizedSearch)

      return matchesFilter && matchesSearch
    })
  }, [allZones, filter, search])

  const activeZoneId = useMemo(() => {
    if (!zones.length) {
      return null
    }

    return selectedZoneId && zones.some((zone) => zone.id === selectedZoneId) ? selectedZoneId : zones[0].id
  }, [selectedZoneId, zones])

  const selectedZone = useMemo(
    () => allZones.find((zone) => zone.id === activeZoneId) ?? null,
    [activeZoneId, allZones],
  )

  const selectedDocument = useMemo(() => {
    if (!selectedZone) {
      return null
    }

    return documents.find((document) => document.zoneIds.includes(selectedZone.id)) ?? null
  }, [documents, selectedZone])

  useEffect(() => {
    if (!selectedDocument) return
    let active = true
    void contentRepository.getDocumentHistory(selectedDocument.sourcePath).then((history) => {
      if (active) setDocumentHistoryState({ sourcePath: selectedDocument.sourcePath, revisions: history })
    })
    return () => { active = false }
  }, [selectedDocument])

  const documentHistory = selectedDocument?.sourcePath === documentHistoryState.sourcePath
    ? documentHistoryState.revisions
    : []

  const effectiveDraft = useMemo(() => {
    if (!selectedDocument) {
      return {
        payload: null,
        rawJson: '',
      }
    }

    if (draftState.sourcePath === selectedDocument.sourcePath) {
      return {
        payload: draftState.payload,
        rawJson: draftState.rawJson,
      }
    }

    const nextDraft = buildDraftFromDocument(selectedDocument)
    return {
      payload: nextDraft.payload,
      rawJson: nextDraft.rawJson,
    }
  }, [draftState.payload, draftState.rawJson, draftState.sourcePath, selectedDocument])

  const selectedPayloadKey = selectedZone && selectedDocument
    ? selectedDocument.zonePayloadKeys?.[selectedZone.id]
    : undefined
  const draftZonePayload = useMemo(
    () => getCmsZonePayload(effectiveDraft.payload, selectedPayloadKey),
    [effectiveDraft.payload, selectedPayloadKey],
  )

  const setDraftPayload = useCallback(
    (value: unknown) => {
      if (!selectedDocument) {
        return
      }

      const payload = mergeCmsZonePayload(effectiveDraft.payload, selectedPayloadKey, value)
      setDraftState({
        sourcePath: selectedDocument.sourcePath,
        payload,
        rawJson: stringifyCmsPayload(payload),
      })
    },
    [effectiveDraft.payload, selectedDocument, selectedPayloadKey],
  )

  const setRawJson = useCallback(
    (value: string) => {
      if (!selectedDocument) {
        return
      }

      const basePayload =
        draftState.sourcePath === selectedDocument.sourcePath
          ? draftState.payload
          : cloneCmsPayload(selectedDocument.payload)

      setDraftState({
        sourcePath: selectedDocument.sourcePath,
        payload: basePayload,
        rawJson: value,
      })
    },
    [draftState.payload, draftState.sourcePath, selectedDocument],
  )

  const hasUnsavedChanges = useMemo(() => {
    if (!selectedDocument) {
      return false
    }

    return stringifyCmsPayload(effectiveDraft.payload) !== stringifyCmsPayload(selectedDocument.payload)
  }, [effectiveDraft.payload, selectedDocument])

  const refresh = useCallback(async () => {
    const nextState = await loadStudioState()
    setAllZones(nextState.zones)
    setDocuments(nextState.documents)
    return nextState
  }, [])

  const saveDocument = useCallback(async () => {
    if (!selectedDocument) {
      return
    }

    const saved = await contentRepository.saveDocument(selectedDocument.sourcePath, effectiveDraft.payload, selectedDocument.updatedAt)
    setDocuments((current) => current.map((document) => (document.sourcePath === saved.sourcePath ? saved : document)))
    const nextZones = await contentRepository.getZones()
    setAllZones(nextZones)
    setDraftState(buildDraftFromDocument(saved))
    setDocumentHistoryState({ sourcePath: saved.sourcePath, revisions: await contentRepository.getDocumentHistory(saved.sourcePath) })
    setStatusMessage(`Cambios guardados localmente para ${saved.label}.`)
  }, [effectiveDraft.payload, selectedDocument])

  const publishDocument = useCallback(async () => {
    if (!selectedDocument) return
    const published = await contentRepository.publishDocument(selectedDocument.sourcePath, effectiveDraft.payload, selectedDocument.updatedAt)
    setDocuments((current) => current.map((document) => document.sourcePath === published.sourcePath ? published : document))
    setAllZones(await contentRepository.getZones())
    setDraftState(buildDraftFromDocument(published))
    setDocumentHistoryState({ sourcePath: published.sourcePath, revisions: await contentRepository.getDocumentHistory(published.sourcePath) })
    setStatusMessage('Contenido publicado en el entorno Preview de Ridaos Web QA.')
  }, [effectiveDraft.payload, selectedDocument])

  const resetDocument = useCallback(async () => {
    if (!selectedDocument) {
      return
    }

    const reset = await contentRepository.resetDocument(selectedDocument.sourcePath, selectedDocument.updatedAt)
    setDocuments((current) => current.map((document) => (document.sourcePath === reset.sourcePath ? reset : document)))
    const nextZones = await contentRepository.getZones()
    setAllZones(nextZones)
    setDraftState(buildDraftFromDocument(reset))
    setDocumentHistoryState({ sourcePath: reset.sourcePath, revisions: await contentRepository.getDocumentHistory(reset.sourcePath) })
    setStatusMessage(`Reset aplicado: ${reset.label} vuelve al default del repositorio.`)
  }, [selectedDocument])

  const restoreDocumentRevision = useCallback(async (revisionId: string) => {
    if (!selectedDocument) return
    const restored = await contentRepository.restoreDocumentRevision(selectedDocument.sourcePath, revisionId, selectedDocument.updatedAt)
    setDocuments((current) => current.map((document) => (document.sourcePath === restored.sourcePath ? restored : document)))
    setAllZones(await contentRepository.getZones())
    setDocumentHistoryState({ sourcePath: restored.sourcePath, revisions: await contentRepository.getDocumentHistory(restored.sourcePath) })
    setDraftState(buildDraftFromDocument(restored))
    setStatusMessage(`Versión local restaurada para ${restored.label}.`)
  }, [selectedDocument])

  const resetAll = useCallback(async () => {
    await contentRepository.resetAll()
    const nextState = await refresh()
    const firstZone = nextState.zones[0] ?? null
    const firstDocument = firstZone
      ? nextState.documents.find((document) => document.zoneIds.includes(firstZone.id)) ?? null
      : null
    setSelectedZoneId(firstZone?.id ?? null)
    setDraftState(buildDraftFromDocument(firstDocument))
    setStatusMessage('Respaldo eliminado. Todo vuelve a la version base local.')
  }, [refresh])

  const exportSnapshot = useCallback(async () => {
    const snapshot = await contentRepository.exportSnapshot()
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `ridaosprint-mock-cms-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
    setStatusMessage('Respaldo exportado en JSON desde la copia local.')
  }, [])

  const importSnapshot = useCallback(
    async (file: File) => {
      if (file.size > CMS_SNAPSHOT_MAX_BYTES) {
        throw new Error('El respaldo supera el límite de 5 MB.')
      }
      const raw = await file.text()
      const parsed = JSON.parse(raw) as CmsSnapshot
      await contentRepository.importSnapshot(parsed)
      const nextState = await refresh()
      const currentZone =
        activeZoneId && nextState.zones.some((zone) => zone.id === activeZoneId)
          ? nextState.zones.find((zone) => zone.id === activeZoneId) ?? null
          : nextState.zones[0] ?? null
      const currentDocument = currentZone
        ? nextState.documents.find((document) => document.zoneIds.includes(currentZone.id)) ?? null
        : null
      setSelectedZoneId(currentZone?.id ?? null)
      setDraftState(buildDraftFromDocument(currentDocument))
      setStatusMessage(`Respaldo importado desde ${file.name}.`)
    },
    [activeZoneId, refresh],
  )

  const applyRawJson = useCallback(() => {
    const parsed = JSON.parse(effectiveDraft.rawJson)
    if (!selectedDocument) {
      return
    }

    setDraftState({
      sourcePath: selectedDocument.sourcePath,
      payload: parsed,
      rawJson: stringifyCmsPayload(parsed),
    })
    setStatusMessage('JSON aplicado al draft local. Falta guardar para persistir.')
  }, [effectiveDraft.rawJson, selectedDocument])

  return {
    allZones,
    zones,
    documents,
    search,
    filter,
    selectedZoneId: activeZoneId,
    selectedZone,
    selectedDocument,
    documentHistory,
    draftPayload: draftZonePayload,
    rawJson: effectiveDraft.rawJson,
    statusMessage,
    isLoading: false,
    hasUnsavedChanges,
    reload: refresh,
    setSearch,
    setFilter,
    setSelectedZoneId,
    setDraftPayload,
    setRawJson,
    saveDocument,
    publishDocument,
    resetDocument,
    restoreDocumentRevision,
    resetAll,
    exportSnapshot,
    importSnapshot,
    applyRawJson,
  }
}
