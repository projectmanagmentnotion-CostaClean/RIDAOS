import { siteMap, siteMapById } from '../../../config/siteMap'
import { cmsDefaultDocuments } from '../data/cmsDefaultDocuments'
import { CMS_MOCK_STORAGE_EVENT, CMS_MOCK_STORAGE_KEY } from './cmsStorageConstants'
import type { ContentRepository } from './contentRepository'
import type { CmsDocument, CmsHistoryRevision, CmsSnapshot, CmsZoneStatus, CmsZoneView } from '../types/cms'
import { cloneCmsPayload } from '../utils/cmsSerialization'
import { isCmsSnapshot } from '../utils/cmsValidation.mjs'
import { appendCmsHistory } from '../utils/cmsHistory.mjs'

export { CMS_MOCK_STORAGE_EVENT }
export { CMS_MOCK_STORAGE_KEY }

type StoredOverride = {
  sourcePath: string
  payload: unknown
  updatedAt: string
}

type StoredState = {
  version: 2
  overrides: Record<string, StoredOverride>
  history: Record<string, CmsHistoryRevision[]>
}

const emptyStoredState = (): StoredState => ({ version: 2, overrides: {}, history: {} })

const defaultDocumentsMap = Object.fromEntries(cmsDefaultDocuments.map((document) => [document.sourcePath, document]))

function getStorage(): Storage | null {
  if (typeof window === 'undefined') {
    return null
  }

  return window.localStorage
}

function readStoredState(): StoredState {
  const storage = getStorage()

  if (!storage) {
    return emptyStoredState()
  }

  const raw = storage.getItem(CMS_MOCK_STORAGE_KEY)

  if (!raw) {
    return emptyStoredState()
  }

  try {
    const parsed = JSON.parse(raw) as { version?: number; overrides?: Record<string, StoredOverride>; history?: unknown }

    if ((parsed.version !== 1 && parsed.version !== 2) || typeof parsed.overrides !== 'object' || !parsed.overrides) {
      return emptyStoredState()
    }

    return {
      version: 2,
      overrides: parsed.overrides as Record<string, StoredOverride>,
      history: parsed.version === 2 && typeof parsed.history === 'object' && parsed.history
        ? Object.fromEntries(Object.entries(parsed.history).filter(([, revisions]) => Array.isArray(revisions))) as Record<string, CmsHistoryRevision[]>
        : {},
    }
  } catch {
    return emptyStoredState()
  }
}

function writeStoredState(state: StoredState) {
  const storage = getStorage()

  if (!storage) {
    return
  }

  storage.setItem(CMS_MOCK_STORAGE_KEY, JSON.stringify(state))

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CMS_MOCK_STORAGE_EVENT))
  }
}

function buildResolvedDocuments(): CmsDocument[] {
  const storedState = readStoredState()

  return cmsDefaultDocuments.map((document) => {
    const override = storedState.overrides[document.sourcePath]

    return {
      ...document,
      payload: cloneCmsPayload(override?.payload ?? document.payload),
      updatedAt: override?.updatedAt ?? null,
      isModified: Boolean(override),
    }
  })
}

function getZoneStatus(zoneId: string, documents: CmsDocument[]): CmsZoneStatus {
  const relatedDocument = documents.find((document) => document.zoneIds.includes(zoneId))
  return relatedDocument?.isModified ? 'modified' : 'default'
}

export class MockContentRepository implements ContentRepository {
  async getZones(): Promise<CmsZoneView[]> {
    const documents = buildResolvedDocuments()

    return siteMap.map((zone) => {
      const document = documents.find((item) => item.zoneIds.includes(zone.id))

      return {
        ...zone,
        status: getZoneStatus(zone.id, documents),
        documentId: document?.id,
      }
    })
  }

  async getDocuments(): Promise<CmsDocument[]> {
    return buildResolvedDocuments()
  }

  async getDocumentBySourcePath(sourcePath: string): Promise<CmsDocument | null> {
    return buildResolvedDocuments().find((document) => document.sourcePath === sourcePath) ?? null
  }

  async saveDocument(sourcePath: string, payload: unknown): Promise<CmsDocument> {
    const document = defaultDocumentsMap[sourcePath]

    if (!document) {
      throw new Error(`Unknown CMS source path: ${sourcePath}`)
    }

    const storedState = readStoredState()
    const updatedAt = new Date().toISOString()
    storedState.overrides[sourcePath] = {
      sourcePath,
      payload: cloneCmsPayload(payload),
      updatedAt,
    }
    storedState.history = appendCmsHistory(storedState.history, sourcePath, {
      id: `${updatedAt}-${Math.random().toString(36).slice(2, 8)}`,
      updatedAt,
      payload: cloneCmsPayload(payload),
    })
    writeStoredState(storedState)

    return {
      ...document,
      payload: cloneCmsPayload(payload),
      updatedAt: storedState.overrides[sourcePath].updatedAt,
      isModified: true,
    }
  }

  async publishDocument(): Promise<CmsDocument> {
    throw new Error('La publicación compartida solo está disponible con el CMS de Ridaos Web QA.')
  }

  async resetDocument(sourcePath: string): Promise<CmsDocument> {
    const document = defaultDocumentsMap[sourcePath]

    if (!document) {
      throw new Error(`Unknown CMS source path: ${sourcePath}`)
    }

    const storedState = readStoredState()
    delete storedState.overrides[sourcePath]
    writeStoredState(storedState)

    return {
      ...document,
      payload: cloneCmsPayload(document.payload),
      updatedAt: null,
      isModified: false,
    }
  }

  async resetAll(): Promise<void> {
    writeStoredState(emptyStoredState())
  }

  async getDocumentHistory(sourcePath: string): Promise<CmsHistoryRevision[]> {
    const history = readStoredState().history[sourcePath]
    return (Array.isArray(history) ? history : [])
      .map((revision) => ({ ...revision, payload: cloneCmsPayload(revision.payload) }))
      .reverse()
  }

  async restoreDocumentRevision(sourcePath: string, revisionId: string): Promise<CmsDocument> {
    const document = defaultDocumentsMap[sourcePath]
    if (!document) throw new Error(`Unknown CMS source path: ${sourcePath}`)

    const storedState = readStoredState()
    const history = Array.isArray(storedState.history[sourcePath]) ? storedState.history[sourcePath] : []
    const revision = history.find((item) => item.id === revisionId)
    if (!revision) throw new Error('CMS revision is no longer available in this browser.')

    const updatedAt = new Date().toISOString()
    const payload = cloneCmsPayload(revision.payload)
    storedState.overrides[sourcePath] = { sourcePath, payload, updatedAt }
    storedState.history = appendCmsHistory(storedState.history, sourcePath, {
      id: `${updatedAt}-${Math.random().toString(36).slice(2, 8)}`,
      updatedAt,
      payload: cloneCmsPayload(payload),
    })
    writeStoredState(storedState)

    return { ...document, payload, updatedAt, isModified: true }
  }

  async exportSnapshot(): Promise<CmsSnapshot> {
    const storedState = readStoredState()

    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      records: Object.values(storedState.overrides).map((override) => ({
        sourcePath: override.sourcePath,
        payload: cloneCmsPayload(override.payload),
        updatedAt: override.updatedAt,
      })),
    }
  }

  async importSnapshot(snapshot: CmsSnapshot): Promise<void> {
    if (!isCmsSnapshot(snapshot)) {
      throw new Error('Invalid CMS snapshot.')
    }

    const invalidRecord = snapshot.records.find((record) => !(record.sourcePath in defaultDocumentsMap))
    if (invalidRecord) {
      throw new Error(`Unknown CMS document in backup: ${invalidRecord.sourcePath}`)
    }

    const overrides = Object.fromEntries(
      snapshot.records.map((record) => [
        record.sourcePath,
        {
          sourcePath: record.sourcePath,
          payload: cloneCmsPayload(record.payload),
          updatedAt: record.updatedAt,
        },
      ]),
    )

    writeStoredState({
      version: 2,
      overrides,
      history: {},
    })
  }
}

export const mockContentRepository = new MockContentRepository()

export function getEditableZoneDocumentSourcePath(zoneId: string) {
  const zone = siteMapById[zoneId]
  return zone?.editableContentPath ?? zone?.filePath ?? null
}
