import { useEffect, useState } from 'react'
import { runtimeConfig } from '../../../config/runtime'
import { getAuthRepository } from '../../../infrastructure/repositoryFactory'
import { createCommerceOrderStatusClient, type CommerceOrderSummary } from '../commerceOrderStatusClient.mjs'
import { createCommerceArtworkAccessClient } from '../commerceArtworkAccessClient.mjs'
import './CommerceAccountOrdersPanel.css'

type PanelState =
  | { kind: 'disabled' }
  | { kind: 'loading' }
  | { kind: 'signed-out' }
  | { kind: 'ready'; orders: CommerceOrderSummary[] }
  | { kind: 'error' }

const orderLabels: Record<string, string> = {
  awaiting_artwork: 'Archivo pendiente',
  awaiting_review: 'En revisión técnica',
  awaiting_payment: 'Pendiente de pago',
  paid: 'Pago confirmado',
  in_production: 'En producción',
  completed: 'Completado',
  cancelled: 'Cancelado',
}

const lineLabels: Record<string, string> = {
  ...orderLabels,
  awaiting_quote: 'Presupuesto pendiente',
}

const productLabels: Record<string, string> = {
  'dtf-metro': 'DTI Innuro por metro',
  'pegatina-sin-laminar': 'Sticker Lab',
}

const formatCurrency = (cents: number) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(cents / 100)
const formatDate = (value: string) => new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium', timeZone: 'Europe/Madrid' }).format(new Date(value))

export default function CommerceAccountOrdersPanel() {
  const [state, setState] = useState<PanelState>({ kind: runtimeConfig.commerceOrderStatusMode === 'qa' ? 'loading' : 'disabled' })
  const [refreshVersion, setRefreshVersion] = useState(0)
  const [downloadingVersion, setDownloadingVersion] = useState<string | null>(null)
  const [downloadError, setDownloadError] = useState(false)

  useEffect(() => {
    if (runtimeConfig.commerceOrderStatusMode !== 'qa') return
    let active = true
    let requestId = 0
    const repository = getAuthRepository()
    const env = import.meta.env as ImportMetaEnv & { VITE_SUPABASE_URL?: string; VITE_SUPABASE_ANON_KEY?: string }
    const client = createCommerceOrderStatusClient({ supabaseUrl: env.VITE_SUPABASE_URL ?? '', anonKey: env.VITE_SUPABASE_ANON_KEY ?? '' })

    const load = async () => {
      const currentRequestId = ++requestId
      setState({ kind: 'loading' })
      try {
        const accessToken = await repository.getAccessToken()
        if (!active || currentRequestId !== requestId) return
        if (!accessToken) {
          setState({ kind: 'signed-out' })
          return
        }
        const orders = await client.listOrders({ authorization: `Bearer ${accessToken}` })
        if (active && currentRequestId === requestId) setState({ kind: 'ready', orders })
      } catch {
        if (active && currentRequestId === requestId) setState({ kind: 'error' })
      }
    }

    void load()
    const unsubscribe = repository.onSessionChange(() => { void load() })
    return () => {
      active = false
      requestId += 1
      unsubscribe()
    }
  }, [refreshVersion])

  const downloadArtwork = async (orderId: string, versionId: string) => {
    if (runtimeConfig.commerceArtworkDownloadMode !== 'qa') return
    setDownloadingVersion(versionId)
    setDownloadError(false)
    try {
      const accessToken = await getAuthRepository().getAccessToken()
      if (!accessToken) throw new Error('signed_out')
      const env = import.meta.env as ImportMetaEnv & { VITE_SUPABASE_URL?: string; VITE_SUPABASE_ANON_KEY?: string }
      const client = createCommerceArtworkAccessClient({ supabaseUrl: env.VITE_SUPABASE_URL ?? '', anonKey: env.VITE_SUPABASE_ANON_KEY ?? '' })
      const { blob, downloadName } = await client.downloadFile({ orderId, versionId, authorization: `Bearer ${accessToken}` })
      const objectUrl = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = objectUrl
      link.download = downloadName
      link.referrerPolicy = 'no-referrer'
      link.hidden = true
      document.body.append(link)
      link.click()
      link.remove()
      window.setTimeout(() => window.URL.revokeObjectURL(objectUrl), 1000)
    } catch {
      setDownloadError(true)
    } finally {
      setDownloadingVersion(null)
    }
  }

  return (
    <section aria-labelledby="commerce-account-orders-title" className="commerce-account-orders">
      <div className="commerce-account-orders__heading">
        <div>
          <p className="dti-orders-kicker">Área personal · QA</p>
          <h2 id="commerce-account-orders-title">Pedidos de tu cuenta</h2>
        </div>
        {state.kind !== 'disabled' ? (
          <button className="action-button action-button-muted" disabled={state.kind === 'loading'} onClick={() => setRefreshVersion((value) => value + 1)} type="button">
            {state.kind === 'loading' ? 'Actualizando…' : 'Actualizar'}
          </button>
        ) : null}
      </div>

      {state.kind === 'disabled' ? <p className="inline-notice" role="status">El historial universal de cuenta QA no está habilitado en este entorno. Los datos de demostración se mantienen identificados por separado.</p> : null}
      {state.kind === 'loading' ? <p aria-live="polite" className="inline-notice" role="status">Consultando solo los pedidos asociados a la sesión…</p> : null}
      {state.kind === 'signed-out' ? <p className="inline-notice" role="status">Inicia sesión en Mi cuenta para consultar los pedidos asociados a esa cuenta.</p> : null}
      {state.kind === 'error' ? <p className="inline-notice" role="alert">No se pudo consultar el historial de cuenta QA. No se muestran datos de demostración en su lugar.</p> : null}
      {downloadError ? <p className="inline-notice" role="alert">No se pudo preparar la descarga. Comprueba tu sesión y vuelve a intentarlo.</p> : null}
      {state.kind === 'ready' && state.orders.length === 0 ? <p className="inline-notice" role="status">Esta cuenta todavía no tiene pedidos universales registrados.</p> : null}

      {state.kind === 'ready' ? state.orders.map((order) => (
        <article className="content-card commerce-account-order" key={order.orderId}>
          <div className="commerce-account-order__header">
            <div><p className="section-label">Pedido {order.orderId}</p><p className="commerce-account-order__date">{formatDate(order.createdAt)}</p></div>
            <span className={`dti-order-status${order.paymentStatus === 'paid' ? ' is-paid' : ''}`}>{orderLabels[order.status] ?? 'Estado pendiente de revisión'}</span>
          </div>
          <div className="commerce-account-order__facts">
            <p>Pago: <strong>{order.paymentStatus === 'paid' ? 'Confirmado' : order.paymentStatus === 'refunded' ? 'Reembolsado' : 'Pendiente de confirmación'}</strong></p>
            <p>Entrega: <strong>{order.shippingMethod === 'pickup' ? 'Recogida en Barcelona' : 'Envío peninsular'}</strong></p>
            <p>Total: <strong>{formatCurrency(order.totalCents)}</strong></p>
          </div>
          <ul className="commerce-account-order__lines">
            {order.lines.map((line) => (
              <li key={`${order.orderId}-${line.lineKey}`}>
                <div><strong>{productLabels[line.productId]}</strong><span>{line.productId === 'dtf-metro'
                  ? `${line.configuration.meters} m`
                  : `${line.quantity} pack(s) · ${line.configuration.quantity} unidades · ${line.configuration.widthCm} × ${line.configuration.heightCm} cm`}</span></div>
                <div><span>{lineLabels[line.status] ?? 'Estado pendiente de revisión'}</span><strong>{formatCurrency(line.totalCents)}</strong></div>
                {line.artworkVersions.length ? (
                  <div className="commerce-account-order__artwork">
                    <small>{line.artworkVersions.length} versión(es) de archivo registrada(s); revisión técnica separada del pago.</small>
                    {runtimeConfig.commerceArtworkDownloadMode === 'qa' ? line.artworkVersions.map((version) => (
                      <button
                        aria-label={`Descargar versión ${version.version} ${version.format} del pedido ${order.orderId}`}
                        className="action-button action-button-muted commerce-account-order__download"
                        disabled={downloadingVersion !== null}
                        key={version.versionId}
                        onClick={() => void downloadArtwork(order.orderId, version.versionId)}
                        type="button"
                      >
                        {downloadingVersion === version.versionId ? 'Preparando descarga…' : `Descargar ${version.format} · v${version.version}`}
                      </button>
                    )) : null}
                  </div>
                ) : <small>Sin versión de archivo registrada.</small>}
              </li>
            ))}
          </ul>
          <p className="commerce-account-order__privacy">Los archivos solo se preparan tras verificar la sesión y la titularidad. El acceso firmado es temporal. No se muestran datos de facturación ni direcciones.</p>
        </article>
      )) : null}
    </section>
  )
}
