import { useEffect, useRef, type ReactNode } from 'react'
import { useAdminUiStore } from '../store/useAdminUiStore'
import { ADMIN_HOME, ADMIN_NAVIGATION, isAdminNavigationItemActive } from '../navigation/adminNavigation.mjs'

type AdminShellProps = {
  title: string
  description: string
  hasDtiWorkspace?: boolean
  children: ReactNode
}

function AdminShell({ title, description, hasDtiWorkspace = false, children }: AdminShellProps) {
  const mobileSidebarOpen = useAdminUiStore((state) => state.mobileSidebarOpen)
  const toggleMobileSidebar = useAdminUiStore((state) => state.toggleMobileSidebar)
  const closeMobileSidebar = useAdminUiStore((state) => state.closeMobileSidebar)
  const menuButtonRef = useRef<HTMLButtonElement | null>(null)
  const currentHash = typeof window !== 'undefined' ? window.location.hash : '#/admin'

  useEffect(() => {
    if (!mobileSidebarOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      closeMobileSidebar()
      menuButtonRef.current?.focus()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [closeMobileSidebar, mobileSidebarOpen])

  return (
    <div className="admin-shell">
      <aside id="admin-sidebar" className={`admin-sidebar${mobileSidebarOpen ? ' is-open' : ''}`}>
        <div className="admin-sidebar-head">
          <p className="section-label">RidaosPrint</p>
          <h2>Web Control Center</h2>
          <p>{hasDtiWorkspace ? 'Espacio DTI aislado en QA. El resto del panel es una muestra local.' : 'Administra la tienda, sus contenidos y sus controles.'}</p>
        </div>
        <div className="admin-sidebar-mode">
          <span className={`status-badge ${hasDtiWorkspace ? 'status-info' : 'status-warning'}`}>{hasDtiWorkspace ? 'DTI QA · acceso por rol' : 'Modo demo · no operativo'}</span>
          {hasDtiWorkspace ? <span className="status-badge status-muted">Las demás áreas son muestras</span> : null}
        </div>
        <nav aria-label="Navegación del panel" className="admin-sidebar-nav">
          <a
            aria-current={isAdminNavigationItemActive(ADMIN_HOME.href, currentHash) ? 'page' : undefined}
            className={`admin-sidebar-link${isAdminNavigationItemActive(ADMIN_HOME.href, currentHash) ? ' is-active' : ''}`}
            href={ADMIN_HOME.href}
            onClick={closeMobileSidebar}
          >
            <span>{ADMIN_HOME.label}</span>
            <small>Estado local</small>
          </a>
          {ADMIN_NAVIGATION.map((group) => (
            <details className="admin-sidebar-group" key={group.id} open={group.openByDefault}>
              <summary>{group.label}</summary>
              <ul>
                {group.items.map((item) => (
                  <li key={item.label}>
                    {item.href ? (
                      <a
                        aria-current={isAdminNavigationItemActive(item.href, currentHash) ? 'page' : undefined}
                        className={`admin-sidebar-link${isAdminNavigationItemActive(item.href, currentHash) ? ' is-active' : ''}`}
                        href={item.href}
                        onClick={closeMobileSidebar}
                      >
                        <span>{item.label}</span>
                        <small>{item.status === 'demo' ? 'Muestra' : item.status === 'local' ? 'Borrador local' : 'En preparación'}</small>
                      </a>
                    ) : (
                      <div aria-disabled="true" className="admin-sidebar-link is-pending">
                        <span>{item.label}</span>
                        <small>En preparación</small>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </nav>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <p className="section-label">Panel interno</p>
            <h1>{title}</h1>
            <p>{description}</p>
            <div className="admin-topbar-meta">
              {hasDtiWorkspace ? <>
                <span>Cola DTI conectada a QA después del inicio de sesión</span>
                <span>Las demás áreas siguen siendo demos</span>
                <span>Permisos comprobados por Supabase en cada acción</span>
              </> : <>
                <span>Demostración local · no modifica datos de negocio</span>
                <span>Pedidos, permisos y contenidos mostrados son muestras</span>
              </>}
            </div>
          </div>
          <button
            ref={menuButtonRef}
            aria-controls="admin-sidebar"
            aria-expanded={mobileSidebarOpen}
            aria-label="Secciones del panel"
            className="action-button action-button-muted admin-menu-button"
            onClick={toggleMobileSidebar}
            type="button"
          >
            Secciones
          </button>
        </header>
        <div className="admin-content">{children}</div>
      </div>
    </div>
  )
}

export default AdminShell
