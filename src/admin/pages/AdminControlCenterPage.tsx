import AdminShell from '../layouts/AdminShell'
import { adminControlAreas } from './adminControlAreas.mjs'

function AdminControlCenterPage() {
  return (
    <AdminShell
      description="Estado actual de las áreas de comercio, contenido e integraciones de Ridaos."
      title="Web Control Center"
    >
      <section aria-labelledby="control-center-status-title" className="admin-control-summary">
        <div>
          <p className="section-label">ESTADO DEL PANEL</p>
          <h2 id="control-center-status-title">Estado de implementación</h2>
          <p>Las fichas describen funciones presentes, borradores locales y conexiones pendientes.</p>
        </div>
        <span className="status-badge status-info">Vista de revisión</span>
      </section>

      <section aria-label="Áreas del Web Control Center" className="admin-control-grid">
        {adminControlAreas.map((area) => (
          <article className="content-card admin-control-card" key={area.title}>
            <div className="admin-control-card-head">
              <h2>{area.title}</h2>
              <span className={`status-badge ${area.kind === 'ready' ? 'status-success' : area.kind === 'pending' ? 'status-muted' : 'status-warning'}`}>
                {area.status}
              </span>
            </div>
            <p>{area.detail}</p>
            {area.href && area.action ? <a className="card-link" href={area.href}>{area.action}</a> : <span aria-disabled="true" className="admin-control-pending">Disponible cuando exista una conexión autorizada</span>}
          </article>
        ))}
      </section>

      <section aria-labelledby="control-center-next-title" className="admin-control-next">
        <div>
          <p className="section-label">SIGUIENTE PASO DE IMPLEMENTACIÓN</p>
          <h2 id="control-center-next-title">Activar la conexión compartida de Web QA</h2>
          <p>El proyecto independiente y su esquema base están preparados. Para revisar el CMS compartido y las cuentas de prueba desde la Preview, faltan una migración de índices y variables limitadas a esta rama. DTI continúa aislado.</p>
        </div>
        <a className="action-button action-link-button" href="#/admin/content">Continuar con contenidos</a>
      </section>
    </AdminShell>
  )
}

export default AdminControlCenterPage
