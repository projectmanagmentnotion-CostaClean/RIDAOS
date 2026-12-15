import { publicRoutes } from '../lib/navigation'
import { useDtiGuestOrder } from '../features/dtf/useDtiGuestOrder'

function MiCuenta() {
  const dti = useDtiGuestOrder()

  return (
    <section className="page account-page premium-page">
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
    </section>
  )
}

export default MiCuenta
