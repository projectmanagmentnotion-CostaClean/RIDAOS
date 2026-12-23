import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import AdminFilterBar from '../components/AdminFilterBar'
import AdminSearchInput from '../components/AdminSearchInput'
import AdminSection from '../components/AdminSection'
import EmptyAdminState from '../components/EmptyAdminState'
import AdminShell from '../layouts/AdminShell'
import { CmsFieldEditor } from '../../features/cms/components/CmsFieldEditor'
import { CmsJsonEditor } from '../../features/cms/components/CmsJsonEditor'
import { CmsStudioSummary } from '../../features/cms/components/CmsStudioSummary'
import { CmsZoneList } from '../../features/cms/components/CmsZoneList'
import { CmsCatalogProductEditor } from '../../features/cms/components/CmsCatalogProductEditor'
import { CmsServiceEditorialEditor } from '../../features/cms/components/CmsServiceEditorialEditor'
import { CmsRouteSeoEditor } from '../../features/cms/components/CmsRouteSeoEditor'
import { useContentStudio } from '../../features/cms/hooks/useContentStudio'
import { routeSeoContent } from '../../content/routeSeoContent'
import type { CmsDocumentType } from '../../features/cms/types/cms'
import AdminApprovalChainsPanel from '../../features/admin-accounts/components/AdminApprovalChainsPanel'
import { approvalChainBlueprints } from '../../features/admin-accounts/mock/adminAccountsMockData'
import { useCmsPreview } from '../../features/cms-preview'
import { useLiveToast } from '../../features/live-feedback'
import { runtimeConfig } from '../../config/runtime'
import { supabaseAuthRepository } from '../../infrastructure/supabase/auth.supabaseRepository'
import { getWebQaStoredSession } from '../../infrastructure/supabase/webQaRestClient'
import { CmsDocumentConflictError } from '../../features/cms/services/futureSupabaseContentRepository'

const filterOptions: Array<{ value: CmsDocumentType | 'all'; label: string }> = [
  { value: 'all', label: 'Todo' },
  { value: 'section', label: 'Seccion' },
  { value: 'data', label: 'Datos' },
  { value: 'config', label: 'Configuracion' },
  { value: 'page', label: 'Pagina' },
  { value: 'admin', label: 'Administracion' },
  { value: 'commerce', label: 'Comercio' },
  { value: 'motion', label: 'Movimiento' },
]

/**
 * Editable Zone: ADMIN_CONTENT_STUDIO
 * Content: src/config/siteMap.ts
 * Visual component: src/admin/pages/ContentStudioPage.tsx
 */
function ContentStudioPage() {
  const sharedMode = runtimeConfig.cmsMode === 'shared'
  const { enabled: previewEnabled, setEnabled: setPreviewEnabled } = useCmsPreview()
  const { confirm, error: toastError, success } = useLiveToast()
  const {
    allZones,
    zones,
    documents,
    search,
    filter,
    selectedZoneId,
    selectedZone,
    selectedDocument,
    documentHistory,
    draftPayload,
    rawJson,
    statusMessage,
    isLoading,
    hasUnsavedChanges,
    reload,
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
  } = useContentStudio()

  const importRef = useRef<HTMLInputElement | null>(null)
  const [localError, setLocalError] = useState('')
  const [qaAuthState, setQaAuthState] = useState<'loading' | 'anonymous' | 'allowed' | 'denied'>('loading')
  const [qaEmail, setQaEmail] = useState('')
  const [qaPassword, setQaPassword] = useState('')
  const [qaAuthError, setQaAuthError] = useState('')
  const [qaAuthBusy, setQaAuthBusy] = useState(false)

  const hasCmsPermission = () => {
    const rawRoles = getWebQaStoredSession()?.user.app_metadata?.ridaos_web_roles
    const roles = Array.isArray(rawRoles) ? rawRoles : typeof rawRoles === 'string' ? [rawRoles] : []
    const roleMap = rawRoles && typeof rawRoles === 'object' && !Array.isArray(rawRoles) ? rawRoles as Record<string, unknown> : {}
    return roles.includes('content_editor') || roles.includes('admin') || roleMap.content_editor === true || roleMap.admin === true
  }
  const canPublishSharedCms = () => {
    const rawRoles = getWebQaStoredSession()?.user.app_metadata?.ridaos_web_roles
    const roles = Array.isArray(rawRoles) ? rawRoles : typeof rawRoles === 'string' ? [rawRoles] : []
    const roleMap = rawRoles && typeof rawRoles === 'object' && !Array.isArray(rawRoles) ? rawRoles as Record<string, unknown> : {}
    return roles.includes('admin') || roleMap.admin === true
  }

  const refreshAfterCmsConflict = async (error: unknown) => {
    if (!(error instanceof CmsDocumentConflictError)) return false
    await reload().catch(() => undefined)
    return true
  }

  useEffect(() => {
    if (!sharedMode) return
    let active = true
    void supabaseAuthRepository.getSession().then(async (session) => {
      if (!active) return
      if (session.status === 'anonymous') {
        setQaAuthState('anonymous')
        return
      }
      if (!hasCmsPermission()) {
        await supabaseAuthRepository.signOut()
        if (active) setQaAuthState('denied')
        return
      }
      setQaAuthState('allowed')
      await reload().catch((error: unknown) => setLocalError(error instanceof Error ? error.message : 'No se pudo cargar el CMS compartido.'))
    }).catch((error: unknown) => {
      if (active) {
        setQaAuthState('anonymous')
        setQaAuthError(error instanceof Error ? error.message : 'No se pudo consultar la sesión de QA.')
      }
    })
    return () => { active = false }
  }, [reload, sharedMode])

  const handleQaSignIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setQaAuthBusy(true)
    setQaAuthError('')
    try {
      const session = await supabaseAuthRepository.signInWithPassword({ email: qaEmail, password: qaPassword })
      if (session.status !== 'authenticated' || !hasCmsPermission()) {
        await supabaseAuthRepository.signOut()
        setQaAuthState('denied')
        return
      }
      setQaAuthState('allowed')
      await reload()
    } catch (error) {
      setQaAuthError(error instanceof Error ? error.message : 'No se pudo iniciar sesión en Web QA.')
    } finally {
      setQaPassword('')
      setQaAuthBusy(false)
    }
  }

  const handleQaSignOut = async () => {
    await supabaseAuthRepository.signOut()
    setQaAuthState('anonymous')
    setQaPassword('')
  }

  const modifiedZones = useMemo(() => allZones.filter((zone) => zone.status === 'modified').length, [allZones])

  if (sharedMode && qaAuthState !== 'allowed') {
    return (
      <AdminShell description="Acceso de edición al CMS compartido de Ridaos Web QA." title="Estudio de contenido">
        <section className="content-card cms-auth-gate" aria-labelledby="cms-qa-auth-title">
          <p className="section-label">Ridaos Web QA · permisos por Supabase</p>
          <h2 id="cms-qa-auth-title">{qaAuthState === 'denied' ? 'Esta cuenta no puede editar contenido' : 'Inicia sesión para editar borradores'}</h2>
          <p>La edición requiere una cuenta autorizada como editora o administradora en el proyecto Web QA. Los permisos se comprueban de nuevo en la base de datos.</p>
          {qaAuthState === 'loading' ? <p role="status">Comprobando sesión…</p> : null}
          {qaAuthState === 'anonymous' ? (
            <form className="cms-auth-gate__form" onSubmit={(event) => void handleQaSignIn(event)}>
              <label>Correo de la cuenta QA<input autoComplete="username" onChange={(event) => setQaEmail(event.target.value)} required type="email" value={qaEmail} /></label>
              <label>Contraseña<input autoComplete="current-password" onChange={(event) => setQaPassword(event.target.value)} required type="password" value={qaPassword} /></label>
              <button className="action-button" disabled={qaAuthBusy} type="submit">{qaAuthBusy ? 'Conectando…' : 'Iniciar sesión'}</button>
            </form>
          ) : null}
          {qaAuthState === 'denied' ? <button className="action-button action-button-muted" onClick={() => setQaAuthState('anonymous')} type="button">Usar otra cuenta</button> : null}
          {qaAuthError ? <p role="alert" className="cms-auth-gate__error">{qaAuthError}</p> : null}
          {localError ? <p role="alert" className="cms-auth-gate__error">{localError}</p> : null}
        </section>
      </AdminShell>
    )
  }

  const handleSave = async () => {
    setLocalError('')
    try {
      await saveDocument()
      success('Borrador guardado', sharedMode ? 'El borrador quedó guardado en Supabase Web QA. Aún requiere publicación.' : 'La copia local ya refleja la última versión del contenido.')
    } catch (error) {
      const conflicted = await refreshAfterCmsConflict(error)
      setLocalError(error instanceof Error ? error.message : 'No se pudo guardar el documento.')
      toastError(conflicted ? 'Documento actualizado por otra sesión' : 'No se pudo guardar', conflicted ? 'Tus ediciones locales se conservaron. Revisa la versión actual antes de volver a guardar.' : 'Revisa el contenido antes de intentarlo otra vez.')
    }
  }

  const handlePublish = async () => {
    if (!sharedMode || !canPublishSharedCms() || hasUnsavedChanges) return
    setLocalError('')
    try {
      await publishDocument()
      success('Contenido publicado', 'La Preview protegida ya puede leer esta versión. Production no cambia.')
    } catch (error) {
      const conflicted = await refreshAfterCmsConflict(error)
      setLocalError(error instanceof Error ? error.message : 'No se pudo publicar el documento en Preview.')
      toastError(conflicted ? 'Documento actualizado por otra sesión' : 'No se pudo publicar', conflicted ? 'Tus ediciones locales se conservaron. Revisa la versión actual antes de volver a publicar.' : 'Supabase Web QA rechazó la publicación o no está configurado.')
    }
  }

  const handleReset = async () => {
    setLocalError('')
    confirm({
      title: 'Restablecer documento',
      description: 'Volveras a la version base de esta zona editable.',
      cancelLabel: 'Seguir editando',
      confirm: { label: 'Restablecer', intent: 'danger' },
      intent: 'danger',
      onConfirm: async () => {
        try {
          await resetDocument()
          success('Documento restablecido', 'La zona vuelve a su version base local.')
        } catch (error) {
          await refreshAfterCmsConflict(error)
          setLocalError(error instanceof Error ? error.message : 'No se pudo resetear el documento.')
        }
      },
    })
  }

  const handleResetAll = async () => {
    setLocalError('')
    confirm({
      title: 'Reiniciar el estudio',
      description: sharedMode ? 'Se crearán borradores con el contenido base para cada documento modificado. No se publicará ningún cambio.' : 'Se eliminarán todos los overrides guardados en este entorno local.',
      cancelLabel: 'Cancelar',
      confirm: { label: 'Reiniciar todo', intent: 'danger' },
      intent: 'danger',
      onConfirm: async () => {
        try {
          await resetAll()
          success('Estudio reiniciado', sharedMode ? 'Los documentos modificados volvieron al contenido base como borradores de QA.' : 'Los cambios locales se han limpiado.')
        } catch (error) {
          await refreshAfterCmsConflict(error)
          setLocalError(error instanceof Error ? error.message : 'No se pudo reiniciar la copia local.')
        }
      },
    })
  }

  const handleRestoreRevision = (revisionId: string, updatedAt: string) => {
    confirm({
      title: sharedMode ? 'Restaurar borrador de QA' : 'Restaurar versión local',
      description: sharedMode ? `Se guardará como borrador una copia de la versión del ${new Date(updatedAt).toLocaleString('es-ES')}.` : `Se aplicará la versión guardada el ${new Date(updatedAt).toLocaleString('es-ES')}. La revisión actual seguirá en el historial de este navegador.`,
      cancelLabel: 'Cancelar',
      confirm: { label: 'Restaurar versión', intent: 'default' },
      intent: 'default',
      onConfirm: async () => {
        setLocalError('')
        try {
          await restoreDocumentRevision(revisionId)
          success('Versión restaurada', sharedMode ? 'La revisión se guardó como borrador compartido de QA.' : 'La revisión se aplicó al borrador local de este navegador.')
        } catch (error) {
          await refreshAfterCmsConflict(error)
          setLocalError(error instanceof Error ? error.message : 'No se pudo restaurar la versión local.')
        }
      },
    })
  }

  const handleExport = async () => {
    setLocalError('')
    try {
      await exportSnapshot()
      success('Respaldo exportado', sharedMode ? 'Ya tienes un archivo local con los borradores compartidos de QA.' : 'Ya tienes una copia local del estado actual del estudio.')
    } catch (error) {
      setLocalError(error instanceof Error ? error.message : 'No se pudo exportar el respaldo.')
    }
  }

  const handleApplyJson = () => {
    setLocalError('')
    try {
      applyRawJson()
      success('JSON aplicado', 'El documento ya refleja la nueva estructura cargada.')
    } catch (error) {
      setLocalError(error instanceof Error ? error.message : 'El JSON no es valido.')
    }
  }

  const handleImportChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    setLocalError('')

    try {
      await importSnapshot(file)
      success('Respaldo importado', 'El estudio ya refleja el contenido del archivo cargado.')
    } catch (error) {
      await refreshAfterCmsConflict(error)
      setLocalError(error instanceof Error ? error.message : 'No se pudo importar el respaldo.')
    } finally {
      event.target.value = ''
    }
  }

  return (
    <AdminShell
      description={sharedMode ? 'CMS compartido de Preview conectado al proyecto aislado Ridaos Web QA.' : 'Editor interno de contenido para revisar zonas, pricing, catalogo, motion y contenido desde una copia local.'}
      title="Estudio de contenido"
    >
      <CmsStudioSummary modifiedZones={modifiedZones} totalDocuments={documents.length} totalZones={allZones.length} />

      <div className="admin-overview-strip cms-studio-strip">
        <article className="content-card admin-overview-card cms-studio-banner">
          {sharedMode ? (
            <>
              <p className="section-label">Borrador compartido · Ridaos Web QA</p>
              <h3>El sitio solo lee documentos publicados; guardar crea un borrador.</h3>
              <p>Las revisiones compartidas quedan en Supabase QA y se filtran mediante RLS. Las cuentas editoras guardan borradores; solo una cuenta administradora puede publicar en Preview.</p>
              <div className="catalog-card-actions cms-preview-actions">
                <span className="status-badge status-info">Sesión QA · {getWebQaStoredSession()?.user.email ?? 'activa'}</span>
                <a className="action-button action-link-button" href="?cmsPreview=1#/">Revisar contenido publicado</a>
                <button className="action-button action-button-muted" onClick={() => void handleQaSignOut()} type="button">Cerrar sesión QA</button>
              </div>
            </>
          ) : (
            <>
              <p className="section-label">Borrador local de este navegador</p>
              <h3>Los cambios se guardan en este navegador; no se publican.</h3>
              <p>Los borradores se conservan en el almacenamiento local de este navegador. No se sincronizan con un servidor ni cambian el sitio publicado.</p>
              <div className="catalog-card-actions cms-preview-actions">
            <span className={`status-badge ${previewEnabled ? 'status-info' : 'status-muted'}`}>
              Vista previa local {previewEnabled ? 'activa' : 'inactiva'}
            </span>
            <button
              className="action-button action-button-muted"
              onClick={() => {
                setPreviewEnabled(true)
                success('Vista previa local activada', 'Este navegador puede revisar los borradores del sitio. No se ha publicado ningún cambio.', 2200)
              }}
              type="button"
            >
              Activar vista previa
            </button>
            <button
              className="action-button action-button-muted"
              onClick={() => {
                setPreviewEnabled(false)
                success('Vista previa local desactivada', 'Este navegador vuelve a mostrar la versión base del sitio.', 2200)
              }}
              type="button"
            >
              Desactivar vista previa
            </button>
            <a className="action-button action-link-button" href="?cmsPreview=1#/">
              Revisar home con borradores
            </a>
          </div>
            </>
          )}
        </article>
        <article className="content-card admin-overview-card cms-studio-banner">
          <p className="section-label">{sharedMode ? 'Límite de alcance' : 'Siguiente capa'}</p>
          <h3>{sharedMode ? 'El CMS no controla precios ni pagos.' : 'Contrato listo para una capa de contenido conectada.'}</h3>
          <p>{sharedMode ? 'Catálogo editorial y textos comparten borradores. Precios, stock y pedidos siguen en sus sistemas existentes; DTI conserva su backend independiente.' : 'La UI trabaja contra un repositorio desacoplado, no contra componentes ni archivos fuente.'}</p>
        </article>
      </div>

      <AdminSection
        actions={
          <div className="catalog-card-actions cms-studio-actions">
            <button className="action-button action-button-muted" onClick={handleExport} type="button">
              Exportar respaldo
            </button>
            <button className="action-button action-button-muted" onClick={() => importRef.current?.click()} type="button">
              Importar respaldo
            </button>
            <button className="action-button action-button-muted" onClick={handleResetAll} type="button">
              Reiniciar todo
            </button>
            <input accept="application/json" aria-label="Importar contenido JSON" className="sr-only" onChange={handleImportChange} ref={importRef} type="file" />
          </div>
        }
        description={sharedMode ? 'Edita borradores compartidos de QA, busca por zona y revisa el historial común.' : 'Edita borradores locales, busca por zona y guarda o exporta una copia de este navegador.'}
        title="Zonas editables"
      >
        <AdminFilterBar>
          <AdminSearchInput label="Buscar zona editable" onChange={setSearch} value={search} />
          <div className="cms-filter-chips" role="group" aria-label="Filtrar zonas">
            {filterOptions.map((option) => (
              <button
                className={`status-badge cms-filter-chip${filter === option.value ? ' is-active' : ''}`}
                key={option.value}
                onClick={() => setFilter(option.value)}
                type="button"
              >
                {option.label}
              </button>
            ))}
          </div>
        </AdminFilterBar>

        {isLoading ? (
          <EmptyAdminState description="Cargando documentos y zonas de contenido." title="Preparando estudio" />
        ) : zones.length === 0 ? (
          <EmptyAdminState description="No hay zonas que coincidan con el filtro actual." title="Sin resultados" />
        ) : (
          <CmsZoneList onSelect={setSelectedZoneId} selectedZoneId={selectedZoneId} zones={zones} />
        )}
      </AdminSection>

      <div className="admin-two-column cms-studio-layout">
        <AdminSection
          actions={
            selectedDocument ? (
              <div className="catalog-card-actions">
                <button className="action-button" disabled={!hasUnsavedChanges} onClick={handleSave} type="button">
                  {sharedMode ? 'Guardar borrador' : 'Guardar cambios'}
                </button>
                {sharedMode && canPublishSharedCms() ? (
                  <button className="action-button" disabled={hasUnsavedChanges} onClick={() => void handlePublish()} type="button">
                    Publicar en Preview
                  </button>
                ) : null}
                <button className="action-button action-button-muted" onClick={handleReset} type="button">
                  Restablecer documento
                </button>
              </div>
            ) : null
          }
          description="Editor visual del documento asociado a la zona seleccionada."
          title={selectedZone ? selectedZone.label : 'Documento'}
        >
          {!selectedZone || !selectedDocument ? (
            <EmptyAdminState
              description="Selecciona una zona editable para abrir el documento asociado."
              title="Sin documento activo"
            />
          ) : (
            <div className="cms-document-editor">
              <article className="content-card cms-zone-meta">
                <div className="cms-zone-meta__grid">
                  <div>
                    <p className="section-label">Zona</p>
                    <strong>{selectedZone.id}</strong>
                  </div>
                  <div>
                    <p className="section-label">Tipo</p>
                    <strong>{selectedZone.type}</strong>
                  </div>
                  <div>
                    <p className="section-label">Estado</p>
                    <strong>{selectedZone.status === 'modified' ? (sharedMode ? 'Borrador QA' : 'Editado localmente') : 'Version base'}</strong>
                  </div>
                  <div>
                    <p className="section-label">Actualizado</p>
                    <strong>{selectedDocument.updatedAt ? new Date(selectedDocument.updatedAt).toLocaleString('es-ES') : 'Sin cambios guardados'}</strong>
                  </div>
                </div>
                <ul className="hint-list">
                  <li>Archivo visual: {selectedZone.filePath}</li>
                  <li>Contenido editable: {selectedZone.editableContentPath ?? selectedZone.filePath}</li>
                  <li>Documento CMS: {selectedDocument.sourcePath}</li>
                </ul>
              </article>

              <article className="content-card cms-document-form">
                <div className="cms-document-form__head">
                  <div>
                    <p className="section-label">Editor de campos</p>
                    <h3>{selectedDocument.label}</h3>
                    <p>{selectedDocument.description}</p>
                  </div>
                  <span className={`status-badge ${hasUnsavedChanges ? 'status-warning' : 'status-muted'}`}>
                    {hasUnsavedChanges ? 'Cambios pendientes' : 'Sin cambios'}
                  </span>
                </div>
                {selectedZone.id === 'CATALOG_PRODUCTS' ? (
                  <CmsCatalogProductEditor onChange={setDraftPayload} value={draftPayload} />
                ) : selectedZone.id === 'SERVICE_EDITORIALS' ? (
                  <CmsServiceEditorialEditor onChange={setDraftPayload} value={draftPayload} />
                ) : selectedZone.id === 'SEO_META' ? (
                  <CmsRouteSeoEditor onChange={setDraftPayload} value={(draftPayload as typeof routeSeoContent) ?? routeSeoContent} />
                ) : <CmsFieldEditor label="Contenido" onChange={setDraftPayload} value={draftPayload} />}
              </article>

              <details className="cms-json-advanced cms-revision-history">
                <summary>{sharedMode ? 'Historial compartido QA' : 'Historial local'} · {documentHistory.length} versiones</summary>
                <article className="content-card cms-revision-history__body">
                  <p>{sharedMode ? 'Las versiones se guardan en Supabase Web QA y están sujetas a RLS.' : 'Las versiones se guardan solo en este navegador (máximo 20 por documento). No son un historial compartido.'}</p>
                  {documentHistory.length === 0 ? (
                    <p>Aún no hay versiones guardadas para este documento.</p>
                  ) : (
                    <ol className="cms-revision-history__list">
                      {documentHistory.map((revision) => (
                        <li key={revision.id}>
                          <time dateTime={revision.updatedAt}>{new Date(revision.updatedAt).toLocaleString('es-ES')}</time>
                          <button className="action-button action-button-muted" onClick={() => handleRestoreRevision(revision.id, revision.updatedAt)} type="button">
                            Restaurar
                          </button>
                        </li>
                      ))}
                    </ol>
                  )}
                </article>
              </details>

              <CmsJsonEditor onApply={handleApplyJson} onChange={setRawJson} value={rawJson} />
            </div>
          )}
        </AdminSection>

        <AdminSection
          description="Estado del estudio, resumen del repositorio activo y ayudas para el siguiente paso."
          title="Estado y contrato"
        >
          <div className="admin-list-card cms-status-stack">
            <article className="admin-list-row">
              <div>
                <strong>{sharedMode ? 'Repositorio compartido' : 'Repositorio activo'}</strong>
                <p>{sharedMode ? 'Supabase Web QA' : 'Repositorio local de contenido'}</p>
              </div>
              <div className="admin-list-row-meta">
                <span className="status-badge status-info">{sharedMode ? 'QA compartido' : 'Local'}</span>
              </div>
            </article>
            <article className="admin-list-row">
              <div>
                <strong>{sharedMode ? 'Límite de publicación' : 'Sincronización remota'}</strong>
                <p>{sharedMode ? 'Los cambios publicados aquí se limitan a QA.' : 'No está disponible en este modo local.'}</p>
              </div>
              <div className="admin-list-row-meta">
                <span className={`status-badge ${sharedMode ? 'status-warning' : 'status-muted'}`}>{sharedMode ? 'Sin Production' : 'Inactiva'}</span>
              </div>
            </article>
            <article className="admin-list-row">
              <div>
                <strong>Mensaje del estudio</strong>
                <p>{statusMessage}</p>
              </div>
            </article>
            {localError ? (
              <article className="admin-list-row">
                <div>
                  <strong>Error</strong>
                  <p>{localError}</p>
                </div>
              </article>
            ) : null}
            <article className="content-card cms-status-note">
              <p className="section-label">Que edita</p>
              <ul className="hint-list">
                <li>Contenido de home, nav, footer, banners y FAQ.</li>
                <li>Pricing, catalogo editable y experiencia de producto.</li>
                <li>Escenas cinematicas y contenido interno.</li>
              </ul>
            </article>
            <article className="content-card cms-status-note">
              <p className="section-label">Limites actuales</p>
              <ul className="hint-list">
                <li>No aplica cambios al storefront en vivo.</li>
                <li>No escribe archivos fuente ni publica cambios automaticamente.</li>
                <li>No sustituye permisos, revisiones ni repositorios conectados.</li>
              </ul>
            </article>
            <article className="content-card cms-status-note">
              <p className="section-label">Ejemplo de flujo editorial</p>
              <p>Este panel ilustra una revisión interna. No registra aprobaciones reales ni publica contenido.</p>
              <AdminApprovalChainsPanel
                chains={[
                  {
                    ...approvalChainBlueprints.content_publish_mock,
                    label: 'Ejemplo de flujo editorial · muestra',
                    steps: [
                      {
                        id: 'content-publish-admin',
                        label: 'Validacion editorial',
                        requiredRole: 'admin',
                        assignedUserId: 'user-admin-marco',
                        status: 'active',
                        notes: 'Revisar copy, CTA y consistencia del respaldo antes de publicar.',
                        timestamp: new Date().toISOString(),
                      },
                    ],
                  },
                ]}
              />
            </article>
          </div>
        </AdminSection>
      </div>
    </AdminShell>
  )
}

export default ContentStudioPage

