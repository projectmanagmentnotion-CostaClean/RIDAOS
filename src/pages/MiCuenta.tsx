import { useMemo, useState, type FormEvent } from 'react'
import CtaPanel from '../components/CtaPanel'
import PageShell from '../components/PageShell'
import SectionHeader from '../components/SectionHeader'
import { runtimeConfig } from '../config/runtime'
import { normalizeLocalProfileDraft } from '../features/account/localProfileDraft.mjs'
import { publicRoutes } from '../lib/navigation'
import { saveCustomer } from '../repositories/customerRepository'
import { useOrderStore } from '../store/useOrderStore'
import { useUserStore } from '../store/useUserStore'
import { usePublicationPolicy } from '../config/publicationContext'
import AuthAccessPanel from '../features/account/components/AuthAccessPanel'

function MiCuenta() {
  const publicationPolicy = usePublicationPolicy()
  const customer = useUserStore((state) => state.customer)
  const orders = useOrderStore((state) => state.orders)
  const [profileEditing, setProfileEditing] = useState(false)
  const [profileDraft, setProfileDraft] = useState({ name: '', email: '', phone: '', company: '' })
  const [profileFeedback, setProfileFeedback] = useState<{ kind: 'error' | 'saved'; message: string } | null>(null)

  const artworkReferenceCount = useMemo(
    () => orders.reduce((sum, order) => sum + order.items.filter((item) => item.artwork.fileName.trim().length > 0).length, 0),
    [orders],
  )

  const editDemoProfile = runtimeConfig.dataMode === 'mock' && runtimeConfig.authMode === 'none'

  const openProfileEditor = () => {
    setProfileDraft({ name: customer.name, email: customer.email, phone: customer.phone, company: customer.company ?? '' })
    setProfileFeedback(null)
    setProfileEditing(true)
  }

  const handleProfileSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!editDemoProfile) return

    const result = normalizeLocalProfileDraft(profileDraft)
    if (result.status === 'invalid') {
      const fieldLabels = { name: 'nombre', email: 'correo', phone: 'teléfono', company: 'empresa' }
      setProfileFeedback({ kind: 'error', message: `Revisa el campo ${fieldLabels[result.field]}.` })
      return
    }

    try {
      await saveCustomer({
        ...customer,
        ...result.value,
        company: result.value.company || undefined,
        updatedAt: new Date().toISOString(),
      })
      setProfileEditing(false)
      setProfileFeedback({ kind: 'saved', message: 'Perfil de demostración guardado en este navegador.' })
    } catch {
      setProfileFeedback({ kind: 'error', message: 'No se pudo guardar el perfil de demostración.' })
    }
  }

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
        <a href="#/mi-cuenta/pedidos">Pedidos y seguimiento</a>
        <a href="#/mi-cuenta/archivos">Archivos</a>
        <a href="#cuenta-perfil">Perfil</a>
        <a href="#cuenta-club">RIDAOS Club</a>
      </nav>

      <div className="split-grid account-layout">
        <article className="content-card account-profile-card hover-lift" data-animate="panel" id="cuenta-perfil" tabIndex={0}>
          <div className="account-profile-heading">
            <SectionHeader eyebrow="Perfil" title={customer.company || customer.name} />
            {editDemoProfile && !profileEditing ? <button className="action-button action-button-muted" onClick={openProfileEditor} type="button">Editar datos de muestra</button> : null}
          </div>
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
          {profileFeedback ? <p className={profileFeedback.kind === 'error' ? 'field-error' : 'inline-notice'} role={profileFeedback.kind === 'error' ? 'alert' : 'status'}>{profileFeedback.message}</p> : null}
          {profileEditing ? <form className="configurator-form account-profile-editor" onSubmit={(event) => void handleProfileSave(event)}>
            <p className="inline-notice" role="note">Edición de demostración: los cambios se guardan solo en este navegador y no actualizan una cuenta real ni se envían a Ridaos.</p>
            <label className="field-group" htmlFor="demo-profile-name"><span className="field-label">Nombre</span><input autoComplete="name" className="form-input" id="demo-profile-name" maxLength={120} required value={profileDraft.name} onChange={(event) => setProfileDraft((current) => ({ ...current, name: event.target.value }))} /></label>
            <label className="field-group" htmlFor="demo-profile-email"><span className="field-label">Correo</span><input autoComplete="email" className="form-input" id="demo-profile-email" maxLength={254} required type="email" value={profileDraft.email} onChange={(event) => setProfileDraft((current) => ({ ...current, email: event.target.value }))} /></label>
            <label className="field-group" htmlFor="demo-profile-phone"><span className="field-label">Teléfono</span><input autoComplete="tel" className="form-input" id="demo-profile-phone" maxLength={40} required type="tel" value={profileDraft.phone} onChange={(event) => setProfileDraft((current) => ({ ...current, phone: event.target.value }))} /></label>
            <label className="field-group" htmlFor="demo-profile-company"><span className="field-label">Empresa (opcional)</span><input autoComplete="organization" className="form-input" id="demo-profile-company" maxLength={120} value={profileDraft.company} onChange={(event) => setProfileDraft((current) => ({ ...current, company: event.target.value }))} /></label>
            <div className="form-actions">
              <button className="action-button" type="submit">Guardar en este navegador</button>
              <button className="action-button action-button-muted" onClick={() => { setProfileEditing(false); setProfileFeedback(null) }} type="button">Cancelar</button>
            </div>
          </form> : null}
          {!editDemoProfile ? <p className="inline-notice" role="status">La edición real del perfil todavía no está conectada a un contrato de cuenta persistente.</p> : null}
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

    </PageShell>
  )
}

export default MiCuenta

