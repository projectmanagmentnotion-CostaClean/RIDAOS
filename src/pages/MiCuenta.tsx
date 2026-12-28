import { useEffect, useState, type FormEvent } from 'react'
import { publicRoutes } from '../lib/navigation'
import { useDtiGuestOrder } from '../features/dtf/useDtiGuestOrder'
import { getDtiStatusLabel } from '../features/dtf/dtiOrderPresentation.mjs'
import { canOpenCustomerDtiOrder } from '../features/dtf/dtiGuestOrderAccess.mjs'
import { runtimeConfig } from '../config/runtime'
import { supabaseAuthRepository } from '../infrastructure/supabase/auth.supabaseRepository'
import { webQaCustomerRepository, type WebQaCustomerOrderLink, type WebQaCustomerProfile } from '../infrastructure/supabase/webQaCustomerRepository'

type AccountState = 'loading' | 'signed-out' | 'customer' | 'denied'

function MiCuenta() {
  const dti = useDtiGuestOrder()
  const sharedQaEnabled = runtimeConfig.cmsMode === 'shared'
  const [accountState, setAccountState] = useState<AccountState>('loading')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [profile, setProfile] = useState<WebQaCustomerProfile | null>(null)
  const [displayName, setDisplayName] = useState('')
  const [orders, setOrders] = useState<WebQaCustomerOrderLink[]>([])
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const loadAccount = async (userId: string) => {
    let customerProfile = await webQaCustomerRepository.getProfile(userId)
    if (!customerProfile) {
      try {
        customerProfile = await webQaCustomerRepository.createProfile(userId)
      } catch {
        customerProfile = await webQaCustomerRepository.getProfile(userId)
        if (!customerProfile) throw new Error('No se pudo preparar el perfil de esta cuenta en Web QA.')
      }
    }
    const linkedOrders = await webQaCustomerRepository.getLinkedOrders(userId)
    setProfile(customerProfile)
    setDisplayName(customerProfile.display_name ?? '')
    setOrders(linkedOrders)
  }

  useEffect(() => {
    if (!sharedQaEnabled) return
    let active = true
    void supabaseAuthRepository.getSession().then(async (session) => {
      if (!active) return
      if (session.status === 'anonymous') {
        setAccountState('signed-out')
        return
      }
      if (session.user.role !== 'customer') {
        await supabaseAuthRepository.signOut()
        if (active) setAccountState('denied')
        return
      }
      await loadAccount(session.user.id)
      if (active) setAccountState('customer')
    }).catch(() => {
      if (active) {
        setAccountState('signed-out')
        setMessage('No se pudo cargar la cuenta de Web QA. Comprueba la red y vuelve a intentarlo.')
      }
    })
    return () => { active = false }
  }, [sharedQaEnabled])

  const handleSignIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      const session = await supabaseAuthRepository.signInWithPassword({ email: email.trim(), password })
      setPassword('')
      if (session.status !== 'authenticated' || session.user.role !== 'customer') {
        await supabaseAuthRepository.signOut()
        setAccountState('denied')
        return
      }
      await loadAccount(session.user.id)
      setAccountState('customer')
      setMessage('Sesión iniciada en la Preview de QA.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo iniciar sesión.')
    } finally {
      setPassword('')
      setBusy(false)
    }
  }

  const handleSaveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const session = await supabaseAuthRepository.getSession()
    if (session.status !== 'authenticated' || session.user.role !== 'customer') return
    setBusy(true)
    setMessage('')
    try {
      const updated = await webQaCustomerRepository.updateProfile(session.user.id, displayName)
      setProfile(updated)
      setMessage('Perfil guardado en Supabase Web QA.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo guardar el perfil.')
    } finally {
      setBusy(false)
    }
  }

  const handleSignOut = async () => {
    await supabaseAuthRepository.signOut()
    setProfile(null)
    setOrders([])
    setPassword('')
    setAccountState('signed-out')
    setMessage('Sesión cerrada.')
  }

  return (
    <section className="page account-page premium-page">
      {sharedQaEnabled ? (
        <article className="content-card account-notice-card" aria-labelledby="web-qa-account-title">
          <p className="eyebrow">ÁREA PERSONAL · PREVIEW QA</p>
          <h1 id="web-qa-account-title">Tu cuenta Ridaos</h1>
          <p>Esta experiencia de QA usa perfiles personales y enlaces de pedidos con acceso propio. Los pedidos y pagos siguen perteneciendo a su sistema de origen.</p>
          {accountState === 'loading' ? <p role="status">Comprobando sesión…</p> : null}
          {accountState === 'denied' ? <p role="alert">Esta cuenta no tiene el rol de cliente autorizado en Ridaos Web QA. Puedes iniciar sesión con una cuenta de cliente QA.</p> : null}
          {accountState === 'signed-out' || accountState === 'denied' ? (
            <form className="cms-auth-gate__form" onSubmit={(event) => void handleSignIn(event)}>
              <label>Correo de la cuenta QA<input autoComplete="username" onChange={(event) => setEmail(event.target.value)} required type="email" value={email} /></label>
              <label>Contraseña<input autoComplete="current-password" onChange={(event) => setPassword(event.target.value)} required type="password" value={password} /></label>
              <button className="action-button" disabled={busy} type="submit">{busy ? 'Conectando…' : 'Iniciar sesión'}</button>
            </form>
          ) : null}
          {accountState === 'customer' ? (
            <div className="admin-two-column">
              <form className="content-card" onSubmit={(event) => void handleSaveProfile(event)}>
                <h2>Datos de cuenta</h2>
                <label>Nombre para mostrar<input autoComplete="name" maxLength={120} onChange={(event) => setDisplayName(event.target.value)} value={displayName} /></label>
                <p className="section-label">{profile?.locale ?? 'es-ES'} · perfil guardado en QA</p>
                <button className="action-button" disabled={busy} type="submit">Guardar perfil</button>
              </form>
              <article className="content-card">
                <h2>Pedidos vinculados</h2>
                <p>Solo aparecen referencias vinculadas por el sistema autorizado. No se muestran estados, importes ni archivos aquí.</p>
                {orders.length ? (
                  <ul className="hint-list account-linked-orders">{orders.map((order) => {
                    const guestAccessMatches = canOpenCustomerDtiOrder(order.source_order_ref, dti.access?.orderId)
                    return (
                      <li className="account-linked-order" key={`${order.source_order_ref}-${order.linked_at}`}>
                        <span>DTI · {order.source_order_ref}</span>
                        {guestAccessMatches
                          ? <a href={publicRoutes.detallePedido}>Abrir seguimiento</a>
                          : <span className="account-linked-order__status">Acceso de seguimiento no vinculado a esta sesión</span>}
                      </li>
                    )
                  })}</ul>
                ) : <p>Aún no hay referencias asociadas a esta cuenta QA.</p>}
              </article>
              <button className="action-button action-button-muted" onClick={() => void handleSignOut()} type="button">Cerrar sesión</button>
            </div>
          ) : null}
          {message ? <p role="status" aria-live="polite">{message}</p> : null}
        </article>
      ) : null}

      {sharedQaEnabled ? (
        <article className="content-card account-notice-card" aria-labelledby="dti-account-tracking-title" aria-live="polite">
          <h2 id="dti-account-tracking-title">Seguimiento de tu pedido DTI</h2>
          {dti.access ? (
            <>
              <p>Pedido vinculado a esta sesión: <strong>{dti.order?.order.id ?? dti.access.orderId}</strong></p>
              <p role="status">{dti.order
                ? getDtiStatusLabel(dti.order.order.status)
                : dti.loading
                  ? 'Consultando el estado del pedido…'
                  : 'El estado todavía no está disponible.'}</p>
              {dti.error ? <p role="alert">No se pudo actualizar: {dti.error}</p> : null}
              <div className="dti-order-actions">
                <button className="action-button action-button-muted" disabled={dti.loading} onClick={() => void dti.refresh()} type="button">
                  {dti.loading ? 'Actualizando…' : 'Actualizar estado'}
                </button>
                <a className="action-button action-link-button" href={publicRoutes.misPedidos}>Ver seguimiento completo</a>
              </div>
            </>
          ) : (
            <>
              <p>No hay un pedido DTI vinculado a esta sesión. El seguimiento de invitado conserva su acceso por sesión; no depende del inicio de sesión del área personal.</p>
              <a className="card-link" href={publicRoutes.dtf}>Abrir DTI Innuro</a>
            </>
          )}
        </article>
      ) : null}

      {!sharedQaEnabled ? (
        <>
          <div className="page-hero account-hero">
            <p className="eyebrow">ÁREA CLIENTE · DTI</p>
            <h1>Consulta tu pedido DTI Innuro.</h1>
            <p>El seguimiento está asociado al acceso seguro de esta sesión.</p>
          </div>
          <article className="content-card account-notice-card" aria-labelledby="account-tracking-title">
            <h2 id="account-tracking-title">Seguimiento del pedido</h2>
            <p>{dti.access
              ? 'Consulta el estado del archivo, el pago y la entrega del pedido vinculado.'
              : 'No hay un pedido vinculado a esta sesión. El seguimiento estará disponible desde el acceso asociado al pedido DTI.'}</p>
            <a className="action-button action-link-button" href={publicRoutes.misPedidos}>Ir a Mis pedidos</a>
          </article>
          <article className="content-card account-notice-card">
            <h2>Datos de cuenta</h2>
            <p>La gestión de direcciones y facturas aún no está disponible en esta área. Para consultar estos datos, contacta con Ridaos.</p>
            <a className="card-link" href={publicRoutes.contacto}>Contactar con Ridaos</a>
          </article>
        </>
      ) : null}

      <article className="content-card account-notice-card" aria-labelledby="ridaos-club-preview-title">
        <p className="eyebrow">RIDAOS CLUB · PREVIEW</p>
        <h2 id="ridaos-club-preview-title">RIDAOS Club, en preparación</h2>
        <p>La propuesta de fidelización aún no tiene condiciones aprobadas. Esta versión no ofrece inscripciones, puntos, descuentos ni ventajas económicas.</p>
      </article>
    </section>
  )
}

export default MiCuenta
