import { useState } from 'react'
import type { CmsDocumentType, CmsZoneView } from '../types/cms'
import { getCmsZonePage } from './cmsPagination.mjs'

const PAGE_SIZE = 8

type CmsZoneListProps = {
  zones: CmsZoneView[]
  selectedZoneId: string | null
  onSelect: (zoneId: string) => void
}

function getZoneTypeLabel(type: CmsDocumentType) {
  switch (type) {
    case 'section':
      return 'Seccion'
    case 'data':
      return 'Datos'
    case 'config':
      return 'Configuracion'
    case 'page':
      return 'Pagina'
    case 'admin':
      return 'Administracion'
    case 'commerce':
      return 'Comercio'
    case 'motion':
      return 'Movimiento'
    default:
      return type
  }
}

export function CmsZoneList({ zones, selectedZoneId, onSelect }: CmsZoneListProps) {
  const [page, setPage] = useState(0)
  const { currentPage, pageCount, pageZones, startIndex } = getCmsZonePage(zones, page, PAGE_SIZE)

  return (
    <div>
      <div className="admin-list-card cms-zone-list">
        {pageZones.map((zone) => (
          <button
            aria-pressed={zone.id === selectedZoneId}
            className={`admin-list-row cms-zone-list__item${zone.id === selectedZoneId ? ' is-active' : ''}`}
            key={zone.id}
            onClick={() => onSelect(zone.id)}
            type="button"
          >
            <div>
              <strong>{zone.id}</strong>
              <p>{zone.label}</p>
              <small>{zone.description}</small>
            </div>
            <div className="admin-list-row-meta cms-zone-list__meta">
              <span className="status-badge status-muted">{getZoneTypeLabel(zone.type)}</span>
              <span className={`status-badge ${zone.status === 'modified' ? 'status-info' : 'status-muted'}`}>
                {zone.status === 'modified' ? 'Editado local' : 'Base'}
              </span>
            </div>
          </button>
        ))}
      </div>
      <nav className="cms-zone-pagination" aria-label="Paginación de zonas">
        <span aria-live="polite">{zones.length === 0 ? 'Sin zonas' : `${startIndex + 1}–${Math.min(startIndex + pageZones.length, zones.length)} de ${zones.length} zonas`}</span>
        <div>
          <button className="action-button action-button-muted" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)} type="button">Anterior</button>
          <span aria-current="page">Página {currentPage + 1} de {pageCount}</span>
          <button className="action-button action-button-muted" disabled={currentPage >= pageCount - 1} onClick={() => setPage(currentPage + 1)} type="button">Siguiente</button>
        </div>
      </nav>
    </div>
  )
}
