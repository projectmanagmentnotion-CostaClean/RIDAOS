import { siteMap } from '../../../config/siteMap'
import { cmsDefaultDocuments } from '../data/cmsDefaultDocuments'
import type { ContentRepository } from './contentRepository'
import type { CmsDocument, CmsHistoryRevision, CmsSnapshot, CmsZoneStatus, CmsZoneView } from '../types/cms'
import { cloneCmsPayload, stringifyCmsPayload } from '../utils/cmsSerialization'
import { isCmsSnapshot } from '../utils/cmsValidation.mjs'
import { webQaRequest } from '../../../infrastructure/supabase/webQaRestClient'

type ContentRow = {
  id: string
  source_path: string
  document_type: CmsDocument['type']
  payload: unknown
  status: 'draft' | 'published'
  updated_at: string
}

type RevisionRow = {
  id: string
  payload: unknown
  created_at: string
}

const defaultsByPath = new Map(cmsDefaultDocuments.map((document) => [document.sourcePath, document]))
const changed = (baseline: unknown, current: unknown) => stringifyCmsPayload(baseline) !== stringifyCmsPayload(current)

function parseDocument(row: ContentRow): CmsDocument | null {
  const baseline = defaultsByPath.get(row.source_path)
  if (!baseline) return null
  return {
    ...baseline,
    payload: cloneCmsPayload(row.payload),
    updatedAt: row.updated_at,
    isModified: changed(baseline.payload, row.payload),
  }
}

export class FutureSupabaseContentRepository implements ContentRepository {
  private async getRows(): Promise<ContentRow[]> {
    const params = new URLSearchParams({ select: 'id,source_path,document_type,payload,status,updated_at', order: 'source_path.asc' })
    const rows = await webQaRequest<ContentRow[]>(`/rest/v1/web_content_documents?${params}`)
    return Array.isArray(rows) ? rows : []
  }

  async getZones(): Promise<CmsZoneView[]> {
    const documents = await this.getDocuments()
    const statusFor = (zoneId: string): CmsZoneStatus =>
      documents.some((document) => document.isModified && document.zoneIds.includes(zoneId)) ? 'modified' : 'default'

    return siteMap.map((zone) => ({
      ...zone,
      status: statusFor(zone.id),
      documentId: documents.find((document) => document.zoneIds.includes(zone.id))?.id,
    }))
  }

  async getDocuments(): Promise<CmsDocument[]> {
    const rows = await this.getRows()
    const remoteByPath = new Map(rows.map((row) => [row.source_path, row]))
    return cmsDefaultDocuments.map((baseline) => {
      const row = remoteByPath.get(baseline.sourcePath)
      const fallback: CmsDocument = { ...baseline, payload: cloneCmsPayload(baseline.payload), updatedAt: null, isModified: false }
      return row ? parseDocument(row) ?? fallback : fallback
    })
  }

  async getDocumentBySourcePath(sourcePath: string): Promise<CmsDocument | null> {
    return (await this.getDocuments()).find((document) => document.sourcePath === sourcePath) ?? null
  }

  async getDocumentHistory(sourcePath: string): Promise<CmsHistoryRevision[]> {
    const document = (await this.getRows()).find((row) => row.source_path === sourcePath)
    if (!document) return []
    const params = new URLSearchParams({
      select: 'id,payload,created_at',
      document_id: `eq.${document.id}`,
      order: 'revision.asc',
    })
    const rows = await webQaRequest<RevisionRow[]>(`/rest/v1/web_content_revisions?${params}`)
    return rows.map((row) => ({ id: row.id, updatedAt: row.created_at, payload: cloneCmsPayload(row.payload) })).reverse()
  }

  async saveDocument(sourcePath: string, payload: unknown): Promise<CmsDocument> {
    const baseline = defaultsByPath.get(sourcePath)
    if (!baseline) throw new Error(`Unknown CMS source path: ${sourcePath}`)
    const params = new URLSearchParams({ on_conflict: 'source_path', select: 'id,source_path,document_type,payload,status,updated_at' })
    const saved = await webQaRequest<ContentRow[]>(`/rest/v1/web_content_documents?${params}`, {
      method: 'POST',
      headers: { prefer: 'resolution=merge-duplicates,return=representation' },
      body: JSON.stringify({ source_path: sourcePath, document_type: baseline.type, payload, status: 'draft' }),
    })
    const result = Array.isArray(saved) && saved[0] ? parseDocument(saved[0]) : null
    if (!result) throw new Error('Supabase Web QA no devolvió el documento guardado.')
    return result
  }

  async publishDocument(sourcePath: string, payload: unknown): Promise<CmsDocument> {
    const baseline = defaultsByPath.get(sourcePath)
    if (!baseline) throw new Error(`Unknown CMS source path: ${sourcePath}`)
    const params = new URLSearchParams({ on_conflict: 'source_path', select: 'id,source_path,document_type,payload,status,updated_at' })
    const published = await webQaRequest<ContentRow[]>(`/rest/v1/web_content_documents?${params}`, {
      method: 'POST',
      headers: { prefer: 'resolution=merge-duplicates,return=representation' },
      body: JSON.stringify({ source_path: sourcePath, document_type: baseline.type, payload, status: 'published' }),
    })
    const result = Array.isArray(published) && published[0] ? parseDocument(published[0]) : null
    if (!result) throw new Error('Supabase Web QA no devolvió el documento publicado.')
    return result
  }

  async resetDocument(sourcePath: string): Promise<CmsDocument> {
    const baseline = defaultsByPath.get(sourcePath)
    if (!baseline) throw new Error(`Unknown CMS source path: ${sourcePath}`)
    return this.saveDocument(sourcePath, cloneCmsPayload(baseline.payload))
  }

  async restoreDocumentRevision(sourcePath: string, revisionId: string): Promise<CmsDocument> {
    const revision = (await this.getDocumentHistory(sourcePath)).find((item) => item.id === revisionId)
    if (!revision) throw new Error('La revisión ya no está disponible en Supabase Web QA.')
    return this.saveDocument(sourcePath, revision.payload)
  }

  async resetAll(): Promise<void> {
    const documents = await this.getDocuments()
    for (const document of documents.filter((item) => item.isModified)) {
      await this.resetDocument(document.sourcePath)
    }
  }

  async exportSnapshot(): Promise<CmsSnapshot> {
    const documents = await this.getDocuments()
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      records: documents
        .filter((document) => document.isModified)
        .map((document) => ({ sourcePath: document.sourcePath, payload: cloneCmsPayload(document.payload), updatedAt: document.updatedAt ?? new Date().toISOString() })),
    }
  }

  async importSnapshot(snapshot: CmsSnapshot): Promise<void> {
    if (!isCmsSnapshot(snapshot)) throw new Error('Copia de seguridad CMS no válida.')
    const invalid = snapshot.records.find((record) => !defaultsByPath.has(record.sourcePath))
    if (invalid) throw new Error(`Unknown CMS document in backup: ${invalid.sourcePath}`)
    for (const record of snapshot.records) await this.saveDocument(record.sourcePath, record.payload)
  }
}

export const futureSupabaseContentRepository = new FutureSupabaseContentRepository()
