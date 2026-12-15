import { publicRoutes } from '../lib/navigation'
import { useDtiGuestOrder } from '../features/dtf/useDtiGuestOrder'
import { getDtiStatusLabel } from '../features/dtf/dtiOrderPresentation.mjs'
import { usePublicationPolicy } from '../config/publicationContext'
import './DtiOrders.css'

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
  }).format(value)

const formatDate = (value: string) =>
  value ? new Intl.DateTimeFormat('es-ES', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(value)) : 'Fecha no disponible'

function MisPedidos() {
  const publicationPolicy = usePublicationPolicy()
  const dtiOnly = publicationPolicy.dtiOnlyMode
  const dti = useDtiGuestOrder()

  return (
    <section className={`page account-page dti-orders-page${dtiOnly ? ' dti-only-orders' : ''}`}>
      <div className="page-hero account-hero">
        <p className="eyebrow">{dtiOnly ? 'Seguimiento DTI' : 'Pedidos'}</p>
        <h1>{dtiOnly ? 'Tu pedido DTI, siempre al día.' : 'Seguimiento del trabajo en curso y del historico reciente.'}</h1>
        <p>{dtiOnly
          ? 'Consulta el estado y los datos confirmados del pedido vinculado a esta sesión.'
          : 'Consulta el estado, la fecha y el importe de tus pedidos en un solo vistazo.'}</p>
      </div>

      {dti.access ? <article className="dti-order-card" aria-live="polite">
        <div className="dti-order-card__header">
          <div><p className="dti-orders-kicker">Pedido vinculado a esta sesión</p><h2>{dti.order?.order.id ?? dti.access.orderId}</h2></div>
          <span className={`dti-order-status${dti.order?.order.paymentStatus === 'paid' ? ' is-paid' : ''}`}>
            {dti.order ? getDtiStatusLabel(dti.order.order.status) : dti.loading ? 'Consultando estado' : 'Estado no disponible'}
          </span>
        </div>
        {dti.loading && !dti.order ? <div className="dti-order-skeleton" role="status" aria-label="Consultando pedido"><span /><span /><span /></div> : null}
        {dti.order ? <>
          <dl className="dti-order-facts">
            <div><dt>Fecha</dt><dd>{formatDate(dti.order.order.createdAt)}</dd></div>
            <div><dt>Producto</dt><dd>DTI Innuro · {dti.order.order.meters} m</dd></div>
            <div><dt>Ancho útil</dt><dd>{dti.order.order.usefulWidthMm / 10} cm</dd></div>
            <div><dt>Pago</dt><dd>{dti.order.order.paymentStatus === 'paid' ? 'Confirmado' : 'Pendiente de confirmación'}</dd></div>
            <div><dt>Entrega</dt><dd>{dti.order.order.shippingMethod === 'pickup' ? 'Recogida BCN' : 'Envío peninsular'}</dd></div>
            <div className="dti-order-facts__total"><dt>Total</dt><dd>{formatCurrency(dti.order.order.totalCents / 100)}</dd></div>
          </dl>
          {dti.order.order.trackingReference ? <p className="dti-order-tracking">Seguimiento: <strong>{dti.order.order.trackingReference}</strong></p> : null}
        </> : null}
        {dti.error ? <div className="dti-order-error" role="alert"><p>No se pudo actualizar el pedido.</p><span>{dti.error}</span></div> : null}
        <div className="dti-order-actions">
          <button className="action-button action-button-muted" disabled={dti.loading} onClick={() => void dti.refresh()} type="button">{dti.loading ? 'Actualizando…' : dti.error ? 'Reintentar consulta' : 'Actualizar estado'}</button>
          <a className="action-button action-link-button" href={publicRoutes.detallePedido}>Ver detalle</a>
        </div>
      </article> : null}

      {!dti.access ? <div className="dti-orders-empty"><span aria-hidden="true">—</span><h2>No hay pedidos vinculados</h2><p>El seguimiento de invitado solo muestra pedidos asociados a esta sesión de navegador.</p><p>Si cambiaste de dispositivo o borraste los datos de sesión, usa el acceso original del pedido.</p><a className="action-button action-link-button" href={publicRoutes.dtf}>Ir a DTI Innuro</a></div> : null}
    </section>
  )
}

export default MisPedidos
