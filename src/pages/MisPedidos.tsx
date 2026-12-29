import { publicRoutes } from '../lib/navigation'
import { getMockLifecycleLabel } from '../features/orders/utils/orderLifecycle'
import { useMemo } from 'react'
import { useOrderStore } from '../store/useOrderStore'
import { useDtiGuestOrder } from '../features/dtf/useDtiGuestOrder'
import { getDtiStatusLabel } from '../features/dtf/dtiOrderPresentation.mjs'
import { usePublicationPolicy } from '../config/publicationContext'
import { runtimeConfig } from '../config/runtime'
import CommerceAccountOrdersPanel from '../features/account/components/CommerceAccountOrdersPanel'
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
  const orders = useOrderStore((state) => state.orders)
  const sortedOrders = useMemo(
    () => [...orders].sort((left, right) => right.createdAt.localeCompare(left.createdAt)),
    [orders],
  )
  const dti = useDtiGuestOrder()
  const accountOrdersEnabled = runtimeConfig.commerceOrderStatusMode === 'qa'
  const visibleOrders = dtiOnly || accountOrdersEnabled ? [] : sortedOrders

  return (
    <section className={`page account-page dti-orders-page${dtiOnly ? ' dti-only-orders' : ''}`}>
      <div className="page-hero account-hero">
        <p className="eyebrow">{dtiOnly ? 'Seguimiento DTI' : 'Pedidos'}</p>
        <h1>{dtiOnly ? 'Tu pedido DTI, siempre al día.' : 'Seguimiento de pedidos.'}</h1>
        <p>{dtiOnly
          ? 'Consulta el estado y los datos confirmados del pedido vinculado a esta sesión.'
          : 'Estado, fecha e importe de tus pedidos en un solo vistazo.'}</p>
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

      {accountOrdersEnabled ? <CommerceAccountOrdersPanel /> : null}

      {dtiOnly && !dti.access ? <div className="dti-orders-empty"><span aria-hidden="true">—</span><h2>No hay pedidos vinculados</h2><p>El seguimiento de invitado solo muestra pedidos asociados a esta sesión de navegador.</p><p>Si cambiaste de dispositivo o borraste los datos de sesión, usa el acceso original del pedido.</p><a className="action-button action-link-button" href={publicRoutes.dtf}>Ir a DTI Innuro</a></div> : null}
      {!dtiOnly && !accountOrdersEnabled ? <p className="inline-notice" role="note">
        Los pedidos de ejemplo solo ilustran esta interfaz; no representan operaciones reales.
      </p> : null}

      {!dtiOnly && !accountOrdersEnabled && visibleOrders.length === 0 ? <div className="empty-state" role="status">
        <h2>No hay registros de demostración</h2>
        <p>Este navegador no tiene pedidos locales de ejemplo que mostrar.</p>
      </div> : null}

      <div className="account-dashboard-grid order-grid">
        {visibleOrders.map((order) => (
          <article className="content-card order-card" key={order.id}>
            <div className="order-card-head">
              <div>
                <p className="section-label">{order.id}</p>
                <h3>{order.items.length === 1 ? order.items[0]?.productName ?? 'Pedido' : `${order.items.length} productos`}</h3>
              </div>
              <span className={`status-badge status-${order.status}`}>{getMockLifecycleLabel(order.status)}</span>
            </div>
            {order.items.length > 1 ? <ul className="order-card-lines">
              {order.items.map((item) => <li key={`${order.id}-${item.id}`}>{item.productName}{item.lineQuantity && item.lineQuantity > 1 ? ` · ${item.lineQuantity} unidades` : ''}</li>)}
            </ul> : null}
            <div className="order-meta-grid">
              <p>Fecha: {formatDate(order.createdAt)}</p>
              <p>Total: {formatCurrency(order.total)}</p>
            </div>
            <a className="action-button action-link-button" href={publicRoutes.detallePedido}>
              Ver pedido
            </a>
          </article>
        ))}
      </div>
    </section>
  )
}

export default MisPedidos

