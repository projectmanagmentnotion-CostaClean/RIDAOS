import { useEffect, useState } from 'react'
import { runtimeConfig } from '../config/runtime'
import { getArtworkHistory } from '../services/uploadService'
import { useUIStore } from '../store/useUIStore'
import type { ArtworkUpload } from '../types/backend'
import { canQueryArtworkHistory } from '../features/account/artworkHistoryAccess.mjs'

const formatDate = (value: string) =>
  new Intl.DateTimeFormat('es-ES', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(value))

function HistorialArchivos() {
  const [files, setFiles] = useState<ArtworkUpload[]>([])
  const loading = useUIStore((state) => state.loadingScopes.files ?? false)
  const uiError = useUIStore((state) => state.errorScopes.files)
  const setLoading = useUIStore((state) => state.setLoading)
  const setError = useUIStore((state) => state.setError)
  const clearError = useUIStore((state) => state.clearError)
  const canLoadHistory = canQueryArtworkHistory(runtimeConfig.dataMode)

  useEffect(() => {
    if (!canLoadHistory) return

    const loadFiles = async () => {
      setLoading('files', true)
      clearError('files')

      try {
        const uploads = await getArtworkHistory()
        setFiles(uploads)
      } catch {
        setError('files', 'No se pudo cargar el historial de archivos.')
      } finally {
        setLoading('files', false)
      }
    }

    void loadFiles()
  }, [canLoadHistory, clearError, setError, setLoading])

  return (
    <section className="page account-page">
      <div className="page-hero account-hero">
        <p className="eyebrow">Historial de archivos</p>
        <h1>Referencias de arte asociadas.</h1>
        <p>
          Consulta los metadatos que devuelve el repositorio de este entorno. Esta pantalla no ofrece una descarga privada del archivo.
        </p>
      </div>

      {runtimeConfig.dataMode === 'mock' ? <p className="inline-notice" role="note">
        Modo de demostración: los metadatos y estados que aparezcan son ejemplos locales y no representan archivos de clientes.
      </p> : null}

      {!canLoadHistory ? <p className="inline-notice" role="status">
        El historial privado no está disponible en este entorno: todavía no se verifica la titularidad de la sesión. No se consultaron archivos.
      </p> : null}

      {loading ? <p className="inline-notice">Cargando historial de archivos...</p> : null}
      {uiError ? <p className="field-error">{uiError}</p> : null}
      {canLoadHistory && !loading && !uiError && files.length === 0 ? <div className="empty-state" role="status">
        <h2>No hay referencias de archivo</h2>
        <p>Este entorno no tiene metadatos de arte disponibles para mostrar.</p>
      </div> : null}

      <div className="file-history-list">
        {files.map((file) => (
          <article className="content-card file-history-card" key={file.id}>
            <div className="file-history-head">
              <div>
                <p className="section-label">{file.formatLabel}</p>
                <h3>{file.fileName}</h3>
              </div>
              <span className={`status-badge status-${file.status}`}>{file.status}</span>
            </div>
            <div className="file-history-grid">
              <p>Subida: {formatDate(file.uploadedAt)}</p>
              <p>Pedido: {file.orderId || 'Por asignar'}</p>
              <p>Estado: {file.status}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export default HistorialArchivos
