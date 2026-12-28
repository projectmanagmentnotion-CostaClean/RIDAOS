import { useMemo } from 'react'
import { OrderLifecycleTimeline } from '../features/orders/components/OrderLifecycleTimeline'
import { getMockLifecycleLabel } from '../features/orders/utils/orderLifecycle'
import { publicRoutes } from '../lib/navigation'
import { getOrderItemSummary } from '../lib/products'
import { useOrderStore } from '../store/useOrderStore'
import { useDtiGuestOrder } from '../features/dtf/useDtiGuestOrder'
import { DtiAdaptationQuoteCard } from '../features/dtf/components/DtiAdaptationQuoteCard'
import { usePublicationPolicy } from '../config/publicationContext'
import { getDtiArtworkValidationLabel, getDtiArtworkValidationNotes, getDtiCheckoutTotalCents, getDtiConfirmedMilestones, getDtiStatusLabel } from '../features/dtf/dtiOrderPresentation.mjs'
import './DtiOrders.css'

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
  }).format(value)

const formatOrderDate = (value: string | null) => value
  ? new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium', timeZone: 'Europe/Madrid' }).format(new Date(value))
  : 'Sin fecha confirmada'

const formatFileSize = (value: number) => value > 0
  ? new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 }).format(value / 1024) + ' KB'
  : 'Tamaño no disponible'

function DetallePedido() {
  const publicationPolicy = usePublicationPolicy()
  const dti = useDtiGuestOrder()
  const orders = useOrderStore((state) => state.orders)
  const order = useMemo(
    () => [...orders].sort((left, right) => right.createdAt.localeCompare(left.createdAt))[0],
    [orders],
  )

  if (publicationPolicy.dtiOnlyMode && !dti.access) {
    return <section className="page account-page">
      <div className="page-hero account-hero">
        <p className="eyebrow">SEGUIMIENTO DTI</p>
        <h1>No hay un pedido asociado a esta sesión.</h1>
        <p>Abre Mis pedidos desde el acceso de seguimiento que recibiste al registrar el pedido DTI.</p>
        <a className="action-button action-link-button" href={publicRoutes.misPedidos}>Ir a Mis pedidos</a>
      </div>
    </section>
  }

  if (dti.access) {
    const remoteOrder = dti.order?.order
    const artwork = dti.order?.latestArtwork
    const validationNotes = artwork ? getDtiArtworkValidationNotes(artwork.validationSummary) : []
    return <section className="page account-page dti-order-detail-page">
      <div className="page-hero account-hero"><p className="eyebrow">Seguimiento DTI</p><h1>Tu pedido, paso a paso.</h1>
        <p>Consulta el estado que Ridaos ha registrado para este pedido.</p></div>
      {dti.loading && !remoteOrder ? <article className="dti-detail-panel" role="status"><p className="dti-orders-kicker">Seguimiento seguro</p><h2>Consultando pedido…</h2><div className="dti-order-skeleton"><span /><span /><span /></div></article> : null}
      {dti.error ? <div className="dti-order-error" role="alert"><p>No se pudo consultar este pedido.</p><span>{dti.error}</span><button className="action-button action-button-muted" disabled={dti.loading} onClick={() => void dti.refresh()} type="button">{dti.loading ? 'Consultando…' : 'Reintentar'}</button></div> : null}
      {remoteOrder ? <>
        <article className="dti-detail-panel dti-detail-summary" aria-live="polite">
          <div className="dti-order-card__header"><div><p className="dti-orders-kicker">Pedido DTI Innuro</p><h2>{remoteOrder.id}</h2><p className="dti-order-date">Registrado {formatOrderDate(remoteOrder.createdAt)}</p></div><span className={`dti-order-status${remoteOrder.paymentStatus === 'paid' ? ' is-paid' : ''}`}>{getDtiStatusLabel(remoteOrder.status)}</span></div>
          <div className="dti-detail-product"><span className="dti-detail-product__mark" aria-hidden="true">DTI</span><div><strong>Innuro por metros</strong><span>{remoteOrder.meters} m · ancho útil {remoteOrder.usefulWidthMm / 10} cm</span></div></div>
          <dl className="dti-order-facts dti-order-facts--detail">
            <div><dt>Producto · IVA incluido</dt><dd>{formatCurrency(remoteOrder.productTotalCents / 100)}</dd></div>
            <div><dt>IVA producto</dt><dd>{formatCurrency(remoteOrder.productVatCents / 100)}</dd></div>
            <div><dt>Entrega · IVA incluido</dt><dd>{formatCurrency(remoteOrder.shippingTotalCents / 100)}</dd></div>
            <div><dt>IVA entrega</dt><dd>{formatCurrency(remoteOrder.shippingVatCents / 100)}</dd></div>
            {dti.order?.adaptationQuote?.status === 'approved' ? <div><dt>Adaptación · IVA incluido</dt><dd>{formatCurrency(dti.order.adaptationQuote.total_cents / 100)}</dd></div> : null}
            <div className="dti-order-facts__total"><dt>Total del pedido</dt><dd>{(() => {
              const totalCents = getDtiCheckoutTotalCents(remoteOrder.totalCents, remoteOrder.productTotalCents, remoteOrder.shippingTotalCents, dti.order?.adaptationQuote)
              return totalCents === null ? '—' : formatCurrency(totalCents / 100)
            })()}</dd></div>
            <div><dt>Pago</dt><dd>{remoteOrder.paymentStatus === 'paid' ? 'Confirmado' : 'Pendiente de confirmación'}</dd></div>
          </dl>
          {remoteOrder.paymentStatus === 'paid' ? <p className="dti-status-note">El pago confirmado no sustituye la revisión técnica ni autoriza producción por sí solo.</p> : null}
        </article>

        <div className="dti-detail-grid">
          <article className="dti-detail-panel">
            <p className="dti-orders-kicker">Archivo y validación</p>
            {artwork ? <>
              <h2 className="dti-file-name">{artwork.fileName}</h2>
              <dl className="dti-order-facts dti-order-facts--compact">
                <div><dt>Formato</dt><dd>{artwork.format}</dd></div>
                <div><dt>Tamaño</dt><dd>{formatFileSize(artwork.sizeBytes)}</dd></div>
                <div><dt>Versión</dt><dd>{artwork.version}</dd></div>
                <div><dt>Validación técnica</dt><dd>{getDtiArtworkValidationLabel(artwork.validation)}</dd></div>
                <div><dt>Referencia aceptada</dt><dd>{artwork.clientAcceptedAt ? 'Sí' : 'Pendiente'}</dd></div>
              </dl>
              {validationNotes.length ? <ul className="dti-validation-list">{validationNotes.map((item) => <li key={item}>{item}</li>)}</ul> : null}
              <p className="dti-private-file-note">El archivo permanece privado. Esta vista muestra sus metadatos y no publica enlaces de descarga.</p>
            </> : <p className="dti-muted-copy">Aún no hay metadatos de archivo disponibles para este pedido.</p>}
          </article>
          <article className="dti-detail-panel">
            <p className="dti-orders-kicker">Entrega y seguimiento</p>
            <h2>{remoteOrder.shippingMethod === 'pickup' ? 'Recogida en Barcelona' : 'Envío peninsular'}</h2>
            {remoteOrder.shippingMethod === 'pickup' ? <p className="dti-muted-copy">Ridaos Print BCN · Carrer d’Aragó 423, Barcelona</p> : null}
            {remoteOrder.shippingMethod === 'pickup' && remoteOrder.pickedUpAt ? <p className="dti-order-tracking">Recogido: <strong>{formatOrderDate(remoteOrder.pickedUpAt)}</strong></p> : null}
            {remoteOrder.shippingMethod !== 'pickup' && remoteOrder.dispatchedAt ? <p className="dti-order-tracking">Despachado: <strong>{formatOrderDate(remoteOrder.dispatchedAt)}</strong></p> : null}
            {remoteOrder.shippingMethod !== 'pickup' && remoteOrder.dispatchReadyAt && !remoteOrder.dispatchedAt ? <p className="dti-order-tracking">Preparado para despacho: <strong>{formatOrderDate(remoteOrder.dispatchReadyAt)}</strong></p> : null}
            {remoteOrder.estimatedDispatchDate ? <p className="dti-order-tracking">Despacho estimado: <strong>{formatOrderDate(remoteOrder.estimatedDispatchDate)}</strong></p> : null}
            {remoteOrder.confirmedLeadTime ? <p className="dti-order-tracking">Plazo confirmado: <strong>{remoteOrder.confirmedLeadTime}</strong></p> : null}
            {remoteOrder.trackingReference ? <p className="dti-order-tracking">Referencia de transporte: <strong>{remoteOrder.trackingReference}</strong></p> : null}
            {remoteOrder.shippingMethod !== 'pickup' && !remoteOrder.trackingReference && !remoteOrder.estimatedDispatchDate && !remoteOrder.dispatchReadyAt && !remoteOrder.dispatchedAt ? <p className="dti-muted-copy">Todavía no hay información de transporte registrada.</p> : null}
          </article>
        </div>

        <DtiAdaptationQuoteCard
          requested={remoteOrder.adaptationRequested}
          quote={dti.order?.adaptationQuote}
          orderToken={dti.access?.token}
          onRefresh={dti.refresh}
        />
        {remoteOrder.adaptationRequested && remoteOrder.adaptationBrief ? <article className="dti-detail-panel dti-adaptation-request-info">
          <strong>Solicitud de adaptación registrada</strong>
          <p>{remoteOrder.adaptationBrief}</p>
          {remoteOrder.adaptationConsentAt ? <small>Consentimiento registrado el {formatOrderDate(remoteOrder.adaptationConsentAt)} · {remoteOrder.adaptationConsentVersion}</small> : <small>Este pedido es anterior al registro de consentimiento de adaptación.</small>}
        </article> : null}

        <article className="dti-detail-panel dti-timeline-panel"><div className="dti-order-card__header"><div><p className="dti-orders-kicker">Actividad registrada</p><h2>Estado del pedido</h2></div><button className="action-button action-button-muted" disabled={dti.loading} onClick={() => void dti.refresh()} type="button">{dti.loading ? 'Actualizando…' : 'Actualizar'}</button></div>
          <ol className="dti-confirmed-timeline">{getDtiConfirmedMilestones(remoteOrder).map((milestone) => <li className={milestone.current ? 'is-current' : ''} key={milestone.id}><span className="dti-confirmed-timeline__dot" aria-hidden="true" /><div><strong>{milestone.label}</strong>{milestone.date ? <time dateTime={milestone.date}>{formatOrderDate(milestone.date)}</time> : null}</div>{milestone.current ? <span className="dti-current-label">Actual</span> : null}</li>)}</ol>
          <p className="dti-private-file-note">Solo se muestran el estado actual y las fechas confirmadas que están disponibles. Los pasos futuros no se dan por iniciados.</p>
        </article>
      </> : null}
      <a className="action-button action-link-button dti-back-link" href={publicRoutes.misPedidos}>Volver a Mis pedidos</a>
      <p className="dti-session-note" role="note">El pedido se consulta al servidor. El acceso de invitado se conserva solo en esta sesión del navegador.</p>
    </section>
  }

  if (!order || order.items.length === 0) {
    return (
      <section className="page account-page">
        <div className="page-hero account-hero">
          <p className="eyebrow">Detalle de pedido</p>
          <h1>No hay pedidos disponibles todavia.</h1>
        </div>
      </section>
    )
  }

  return (
    <section className="page account-page">
      <div className="page-hero account-hero">
        <p className="eyebrow">Detalle de pedido</p>
        <h1>Vista completa del pedido y su estado actual.</h1>
        <p>
          Esta ficha prioriza estado, configuracion y archivo vinculado para que tengas una lectura clara del pedido.
        </p>
      </div>

      <p className="inline-notice" role="note">
        Datos de demostración: esta ficha, su archivo y su estado son ejemplos locales; no representan un pedido real ni autorizan producción o cobro.
      </p>

      <div className="split-grid account-layout">
        <article className="content-card">
          <p className="section-label">Pedido {order.id}</p>
          <div className="summary-list">
            {order.items.map((orderItem) => <div className="summary-row" key={`product-${orderItem.id}`}>
              <span>{orderItem.productName}</span>
              <strong>{orderItem.lineQuantity && orderItem.lineQuantity > 1 ? `${orderItem.lineQuantity} unidades` : '1 unidad'}</strong>
            </div>)}
            <div className="summary-row">
              <span>Estado</span>
              <strong>{getMockLifecycleLabel(order.status)}</strong>
            </div>
            <div className="summary-row summary-row-total">
              <span>Estado de pago</span>
              <strong>Se confirmara en el siguiente paso</strong>
            </div>
          </div>
          <div className="form-actions">
            <button className="action-button" disabled type="button">
              Pagar pedido
            </button>
            <a className="action-button action-button-muted action-link-button" href={publicRoutes.contacto}>
              Contactar
            </a>
          </div>
        </article>

        <article className="content-card premium-file-panel">
          <p className="section-label">Configuración y archivo por línea</p>
          <p className="inline-notice" role="note">Para volver a pedir, cada producto se abre en su configurador actual. Se revisan de nuevo el precio, la disponibilidad y el archivo; este detalle no reutiliza el total ni adjunta archivos antiguos.</p>
          <div className="account-dashboard-grid">
            {order.items.map((orderItem) => {
              const productHref = orderItem.configuration.productHref
              const reconfigureHref = typeof productHref === 'string' && productHref.startsWith('#/')
                ? productHref
                : publicRoutes.catalogo

              return <article className="premium-file-card" key={`line-${orderItem.id}`}>
                <p className="section-label">{orderItem.productName}</p>
                <span className="premium-file-format">{orderItem.artwork.formatLabel}</span>
                <h3>{orderItem.artwork.fileName || 'Archivo pendiente'}</h3>
                <p>{orderItem.artwork.notes || 'El archivo deberá volver a revisarse para un nuevo pedido.'}</p>
                {getOrderItemSummary(orderItem).map((line, index) => <p key={`${orderItem.id}-config-${index}`}>{line}</p>)}
                <a className="action-button action-link-button" href={reconfigureHref}>Reconfigurar para volver a pedir</a>
              </article>
            })}
          </div>
        </article>
      </div>

      <article className="content-card timeline-card">
        <p className="section-label">Timeline del pedido</p>
        <OrderLifecycleTimeline status={order.status} />
      </article>
    </section>
  )
}

export default DetallePedido
