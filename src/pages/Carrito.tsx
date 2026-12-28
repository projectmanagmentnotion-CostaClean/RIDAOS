import { useEffect, useMemo, useRef, useState } from 'react'
import { footerContent, pricingContent } from '../content'
import { CartLineItem } from '../features/cart/components/CartLineItem'
import { CartRecommendations } from '../features/cart/components/CartRecommendations'
import { CartSummaryPanel } from '../features/cart/components/CartSummaryPanel'
import { useCartSummary } from '../features/cart/hooks/useCartSummary'
import { useLiveToast } from '../features/live-feedback'
import { initStorefrontRevealAnimations } from '../features/motion/revealAnimations'
import { getContinueShoppingHref, publicRoutes } from '../lib/navigation'
import { getQuoteServices } from '../lib/catalogSelectors'
import { clearLocalQuoteDraft, readLocalQuoteDraft, type SavedLocalQuoteDraft } from '../features/quotes/quoteSubmissionAdapter.mjs'
import { useCartStore } from '../store/useCartStore'
import { usePublicationPolicy } from '../config/publicationContext'
import { getDtiCutoffStatus, getDtiPreparationPlan } from '../config/pricing/dtiInnuroPricing.mjs'
import './DtiCartCheckout.css'

const formatCurrency = (value: number) =>
  new Intl.NumberFormat(pricingContent.locale, {
    style: 'currency',
    currency: pricingContent.currency,
  }).format(value)

/**
 * Editable Zone: CART_DRAWER
 * Content: src/content/pricingContent.ts
 * Visual component: src/pages/Carrito.tsx
 */
function Carrito() {
  const publicationPolicy = usePublicationPolicy()
  const dtiOnly = publicationPolicy.dtiOnlyMode
  const continueShoppingHref = dtiOnly ? publicRoutes.dtf : getContinueShoppingHref()
  const continueShoppingLabel = dtiOnly ? 'Volver a DTI Innuro' : pricingContent.cart.continueShoppingLabel
  const pageRef = useRef<HTMLElement | null>(null)
  const items = useCartStore((state) => state.items)
  const removeItem = useCartStore((state) => state.removeItem)
  const clearCart = useCartStore((state) => state.clearCart)
  const updateItemQuantity = useCartStore((state) => state.updateItemQuantity)
  const setShippingMethod = useCartStore((state) => state.setShippingMethod)
  const summary = useCartSummary()
  const [quoteDraft, setQuoteDraft] = useState<SavedLocalQuoteDraft | null>(() => readLocalQuoteDraft())
  const quoteServiceLabel = useMemo(
    () => quoteDraft ? getQuoteServices().find((service) => service.key === quoteDraft.service)?.label ?? quoteDraft.service : '',
    [quoteDraft],
  )
  const dtiMeters = dtiOnly && items.length === 1 ? Number(items[0].configuration.meters) : 0
  const dtiPreparation = dtiMeters > 0 ? getDtiPreparationPlan(dtiMeters) : null
  const dtiCutoff = getDtiCutoffStatus()
  const dtiCutoffCopy = dtiCutoff.startsNextWorkingDay
    ? 'Los pedidos recibidos ahora pasan al siguiente día laborable.'
    : 'Los pedidos antes de las 18:30 (Europe/Madrid) cuentan desde el mismo día laborable.'
  const { confirm, info, success, toast, warning } = useLiveToast()
  const pendingArtworkItems = items.filter(
    (item) => item.artwork.acceptance?.acceptanceRequired && !item.artwork.acceptance.clientAccepted && !item.artwork.acceptance.designerHelpRequested,
  )

  useEffect(() => {
    const root = pageRef.current

    if (!root) {
      return
    }

    const context = initStorefrontRevealAnimations(root)
    return () => context.revert()
  }, [])

  const handleRemoveItem = (itemId: string) => {
    const removedItem = items.find((item) => item.id === itemId)

    if (!removedItem) {
      return
    }

    removeItem(itemId)
    toast({
      tone: 'info',
      title: 'Producto retirado',
      description: `${removedItem.productName} ha salido del carrito.`,
      durationMs: 4200,
      action: {
        label: 'Deshacer',
        onAction: () => useCartStore.getState().addItem(removedItem),
      },
    })
  }

  const handleClearCart = () => {
    if (items.length === 0) {
      return
    }

    confirm({
      title: 'Vaciar carrito',
      description: 'Eliminaremos las lineas actuales y su configuracion asociada.',
      cancelLabel: 'Mantener carrito',
      confirm: { label: 'Vaciar carrito', intent: 'danger' },
      intent: 'danger',
      onConfirm: () => {
        clearCart()
        warning('Carrito vaciado', dtiOnly ? 'Puedes configurar de nuevo tu pedido DTI Innuro.' : 'Puedes volver a empezar o recuperar productos desde el catalogo.', 3000)
      },
    })
  }

  const handleClearQuoteDraft = () => {
    if (!quoteDraft) return
    confirm({
      title: 'Borrar borrador de presupuesto',
      description: 'Se eliminará el borrador guardado en este navegador. No se enviará ninguna solicitud.',
      cancelLabel: 'Conservar borrador',
      confirm: { label: 'Borrar borrador', intent: 'danger' },
      intent: 'danger',
      onConfirm: () => {
        if (clearLocalQuoteDraft()) {
          setQuoteDraft(null)
          warning('Borrador eliminado', 'El borrador local se ha borrado de este navegador.', 3000)
          return
        }
        warning('No se pudo borrar', 'El navegador no permitió eliminar el borrador local.', 3500)
      },
    })
  }

  return (
    <section className={`page${dtiOnly ? ' dti-cart-page' : ''}`} ref={pageRef}>
      <div className="page-hero" data-animate="hero">
        <p className="eyebrow">{dtiOnly ? 'DTI INNURO · CARRITO' : pricingContent.cart.heroEyebrow}</p>
        <h1>{dtiOnly ? 'Tu pedido, claro antes de continuar.' : pricingContent.cart.heroTitle}</h1>
        <p>{dtiOnly ? 'Revisa metraje, archivo, preparación y entrega. El total con IVA permanece visible antes del checkout.' : pricingContent.cart.heroDescription}</p>
      </div>

      <div className="split-grid cart-layout cart-layout--premium" data-animate="reveal">
        <article className="content-card" data-animate="panel">
          {quoteDraft && !dtiOnly ? (
            <section className="cart-quote-draft" aria-labelledby="cart-quote-draft-title">
              <div className="premium-panel-header">
                <div>
                  <p className="section-label">Proyecto a medida · borrador local</p>
                  <h2 id="cart-quote-draft-title">{quoteServiceLabel}</h2>
                </div>
                <span className="premium-caption">Sin precio · fuera del checkout</span>
              </div>
              <p className="cart-quote-draft__details">{quoteDraft.details}</p>
              <dl className="cart-quote-draft__facts">
                <div><dt>Medidas indicadas</dt><dd>{quoteDraft.width || quoteDraft.height ? `${quoteDraft.width || '—'} × ${quoteDraft.height || '—'}` : 'Por definir'}</dd></div>
                <div><dt>Archivo de referencia</dt><dd>{quoteDraft.fileName || 'No adjunto'}</dd></div>
                <div><dt>Estado</dt><dd>Guardado en este navegador · no enviado</dd></div>
              </dl>
              <div className="form-actions">
                <a className="action-button action-link-button" href={publicRoutes.presupuesto}>Seguir editando el borrador</a>
                <button className="action-button action-button-muted" onClick={handleClearQuoteDraft} type="button">Borrar borrador</button>
              </div>
            </section>
          ) : null}
          <div className="premium-panel-header">
            <div>
              <p className="section-label">{dtiOnly ? 'Línea DTI' : 'Items'}</p>
              <h2>{dtiOnly ? 'DTI Innuro listo para revisar.' : 'Lineas listas para revisar y confirmar.'}</h2>
            </div>
            <span className="premium-caption">
              {dtiOnly ? `${summary.itemCount} línea · ${dtiMeters || '—'} m configurados` : `${summary.lineCount} unidades en el pedido`}
            </span>
          </div>

          {items.length === 0 ? (
            <div className="empty-state premium-empty-state">
              <p>{pricingContent.cart.emptyState}</p>
              <a className="card-link" href={continueShoppingHref}>
                {continueShoppingLabel}
              </a>
            </div>
          ) : (
            <div className="cart-items">
              {items.map((item) => (
                <CartLineItem
                  dtiPresentation={dtiOnly}
                  formatCurrency={formatCurrency}
                  item={item}
                  key={item.id}
                  onQuantityChange={(quantity) => {
                    updateItemQuantity(item.id, quantity)
                    info('Cantidad actualizada', 'El total de la linea se ha recalculado.', 1500)
                  }}
                  onRemove={() => handleRemoveItem(item.id)}
                />
              ))}
            </div>
          )}
          {dtiOnly && items.length > 0 ? <div className="dti-cart-timeline" aria-label="Plazo estimado de preparación">
            <span className="dti-cart-timeline__eyebrow">PREPARACIÓN DEL TALLER</span>
            <strong>{dtiPreparation?.label ?? 'Plazo bajo consulta'}</strong>
            <p>{dtiCutoffCopy} El transporte se suma al tiempo de preparación.</p>
          </div> : null}
        </article>

        <div className="summary-stack" data-animate="reveal">
          <CartSummaryPanel
            formatCurrency={formatCurrency}
            onShippingChange={setShippingMethod}
            summary={summary}
            dtiPresentation={dtiOnly}
          />

          <article className="content-card premium-cart-cta" data-animate="panel" data-cursor-zone="conversion">
            <p className="section-label">Siguiente paso</p>
            <h3>{dtiOnly ? 'Archivo, revisión y pago siguen siendo pasos distintos.' : 'Confirma tu pedido sin perder contexto.'}</h3>
            <ul className="hint-list">
              {dtiOnly ? <>
                <li>PNG y PDF pasan validación técnica en servidor antes de impresión directa.</li>
                <li>AI, PSD, SVG y CDR requieren revisión profesional antes de aprobar producción.</li>
                <li>La preparación del taller y el transporte mantienen plazos separados.</li>
              </> : <>
              <li>El checkout mantiene entrega y lectura del pedido sin rehacer tu configuracion.</li>
              <li>La comprobacion tecnica sigue siendo el paso previo a cualquier produccion real.</li>
              <li>{footerContent.description}</li>
              </>}
            </ul>
            {pendingArtworkItems.length ? (
              <p className="inline-notice">
                Tienes {pendingArtworkItems.length} linea(s) con archivo pendiente de aceptar. Puedes revisarlas desde cada producto o continuar al checkout para ver exactamente que falta.
              </p>
            ) : null}

            <div className="form-actions">
              <button
                className="action-button action-button-muted"
                disabled={items.length === 0}
                onClick={handleClearCart}
                type="button"
              >
                {pricingContent.cart.clearCartLabel}
              </button>
              <a
                className="action-button action-button-muted action-link-button"
                data-cursor="interactive"
                href={continueShoppingHref}
              >
                {dtiOnly ? 'Seguir con DTI Innuro' : pricingContent.cart.keepShoppingLabel}
              </a>
              <a
                className={`action-button action-link-button${items.length === 0 ? ' is-disabled' : ''}`}
                data-cursor="sales"
                onClick={() => {
                  if (items.length > 0) {
                    success('Resumen preparado', 'Pasas al checkout con tu configuracion y entrega activas.', 1800)
                  }
                }}
                href={items.length === 0 ? publicRoutes.carrito : publicRoutes.checkout}
              >
                {dtiOnly ? 'Continuar al checkout' : pricingContent.cart.checkoutLabel}
              </a>
            </div>
          </article>
        </div>
      </div>

      <div data-animate="reveal">
        <CartRecommendations />
      </div>
      {dtiOnly && items.length > 0 ? <div className="dti-commerce-mobile-bar" role="region" aria-label="Total del pedido y acceso al checkout">
        <div className="dti-commerce-mobile-bar__amount"><span>TOTAL · IVA INCLUIDO</span><strong>{formatCurrency(summary.total)}</strong></div>
        <a className="dti-commerce-mobile-bar__action" href={publicRoutes.checkout}>Continuar <span aria-hidden="true">→</span></a>
      </div> : null}
    </section>
  )
}

export default Carrito
