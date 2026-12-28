import { useMemo } from 'react'
import CtaPanel from '../components/CtaPanel'
import PageShell from '../components/PageShell'
import SectionHeader from '../components/SectionHeader'
import { publicRoutes } from '../lib/navigation'
import { useOrderStore } from '../store/useOrderStore'
import { useUserStore } from '../store/useUserStore'
import { usePublicationPolicy } from '../config/publicationContext'
import AuthAccessPanel from '../features/account/components/AuthAccessPanel'

const quickLinks = [
  { label: 'Mis pedidos', href: '#/mi-cuenta/pedidos' },
  { label: 'Historial de archivos', href: '#/mi-cuenta/archivos' },
  { label: 'Perfil de demostración', href: '#cuenta-perfil' },
  { label: 'RIDAOS Club', href: '#cuenta-club' },
]

function MiCuenta() {
  const publicationPolicy = usePublicationPolicy()
  const customer = useUserStore((state) => state.customer)
  const orders = useOrderStore((state) => state.orders)

  const artworkReferenceCount = useMemo(
    () => orders.reduce((sum, order) => sum + order.items.filter((item) => item.artwork.fileName.trim().length > 0).length, 0),
    [orders],
  )

  if (publicationPolicy.dtiOnlyMode) {
    return (
      <section className="page account-page premium-page">
        <div className="page-hero account-hero">
          <p className="eyebrow">ÁREA CLIENTE · DTI</p>
          <h1>Consulta tu pedido DTI Innuro.</h1>
          <p>El seguimiento del pedido de prueba queda asociado al acceso seguro de esta sesión.</p>
        </div>
        <AuthAccessPanel />
        <article className="content-card account-notice-card">
          <h2>Seguimiento del pedido</h2>
          <p>Abre Mis pedidos para consultar el estado del archivo, el pago y la entrega cuando el pedido tenga acceso asociado.</p>
          <a className="action-button action-link-button" href={publicRoutes.misPedidos}>Ir a Mis pedidos</a>
        </article>
      </section>
    )
  }

  return (
    <PageShell className="account-page premium-page">
      <SectionHeader
        className="account-hero premium-hero"
        description="Aqui reunimos perfil, pedidos y archivos para que el seguimiento del cliente sea claro en cada proyecto."
        eyebrow="Area cliente"
        hero
        title="Tu area cliente en un solo lugar."
      />

      <p className="inline-notice account-demo-notice" role="note">
        Prototipo local: el perfil y los pedidos que ves aquí son datos de demostración. No representan una cuenta ni operaciones reales.
      </p>
      <AuthAccessPanel />

      <nav aria-label="Secciones de tu cuenta" className="account-section-nav">
        <a href="#cuenta-pedidos">Pedidos</a>
        <a href="#cuenta-perfil">Perfil</a>
        <a href="#cuenta-club">RIDAOS Club</a>
      </nav>

      <div className="split-grid account-layout">
        <article className="content-card account-profile-card hover-lift" data-animate="panel" id="cuenta-perfil" tabIndex={0}>
          <SectionHeader eyebrow="Perfil" title={customer.company || customer.name} />
          <div className="account-profile-grid">
            <div className="account-profile-item">
              <span className="meta-label">Empresa declarada</span>
              <strong>{customer.company || 'No declarada'}</strong>
            </div>
            <div className="account-profile-item">
              <span className="meta-label">Email</span>
              <strong>{customer.email}</strong>
            </div>
            <div className="account-profile-item">
              <span className="meta-label">Telefono</span>
              <strong>{customer.phone}</strong>
            </div>
            <div className="account-profile-item">
              <span className="meta-label">Estado del perfil</span>
              <strong>No verificado</strong>
            </div>
          </div>
        </article>

        <CtaPanel
          actions={<a className="card-link" href={publicRoutes.dtf}>Volver al configurador</a>}
          className="account-notice-card"
          description="Los datos del perfil y la actividad son de muestra. El acceso persistente a pedidos y archivos todavía está por implementar."
          label="Prototipo local"
          title="Estructura de cuenta en preparación."
        />
      </div>

      <section className="account-section">
        <div id="cuenta-pedidos">
          <SectionHeader eyebrow="Pedidos" title="Tu actividad reciente." />
        </div>
        <div className="account-dashboard-grid">
          <article className="content-card account-link-card hover-lift" data-animate="panel" tabIndex={0}>
            <h3>Pedidos de demostración</h3>
            <p>Este contador procede del store local de ejemplo; no es un historial de pedidos de cliente.</p>
            <strong>{orders.length} registros de muestra</strong>
          </article>
          <article className="content-card account-link-card hover-lift" data-animate="panel" tabIndex={0}>
            <h3>Referencias de arte de muestra</h3>
            <p>Solo se cuentan nombres del prototipo; no hay descarga privada ni acceso seguro implementado aquí.</p>
            <strong>{artworkReferenceCount} referencias de muestra</strong>
          </article>
        </div>
      </section>

      <section aria-labelledby="account-club-title" className="account-section" id="cuenta-club">
        <SectionHeader eyebrow="RIDAOS Club" title="Una experiencia de fidelidad en preparación." />
        <article className="content-card account-club-card">
          <span className="status-badge status-warning">Aún no disponible</span>
          <h3 id="account-club-title">Tu actividad podrá acompañarte entre pedidos.</h3>
          <p>Estamos preparando el espacio del Club. El saldo, las recompensas y las condiciones aparecerán cuando exista una política comercial aprobada y un registro de movimientos verificable.</p>
          <p className="account-club-card__note">Esta vista no calcula puntos, descuentos ni beneficios y no activa un programa de fidelidad.</p>
        </article>
      </section>

      <section className="account-section">
        <SectionHeader eyebrow="Accesos del prototipo" title="Secciones disponibles para explorar." />
        <div className="account-dashboard-grid">
          {quickLinks.map((item) => (
            <article className="content-card account-link-card hover-lift" data-animate="panel" key={item.label} tabIndex={0}>
              <h3>{item.label}</h3>
              <p>Vista de demostración; no modifica ni recupera datos reales.</p>
              <a className="card-link" href={item.href}>
                Abrir
              </a>
            </article>
          ))}
        </div>
      </section>
    </PageShell>
  )
}

export default MiCuenta
