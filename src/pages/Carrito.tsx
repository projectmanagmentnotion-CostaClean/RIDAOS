import { useEffect, useRef, useState } from 'react'
import { footerContent, pricingContent } from '../content'
import { CartLineItem } from '../features/cart/components/CartLineItem'
import { CartRecommendations } from '../features/cart/components/CartRecommendations'
import { CartSummaryPanel } from '../features/cart/components/CartSummaryPanel'
import { QuoteCartDraftLineItem } from '../features/cart/components/QuoteCartDraftLineItem'
import { useCartSummary } from '../features/cart/hooks/useCartSummary'
import { useLiveToast } from '../features/live-feedback'
import { initStorefrontRevealAnimations } from '../features/motion/revealAnimations'
import { getContinueShoppingHref, getQuoteDraftHref, publicRoutes } from '../lib/navigation'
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
  const quoteDrafts = useCartStore((state) => state.quoteDrafts)
  const couponCode = useCartStore((state) => state.couponCode)
  const removeItem = useCartStore((state) => state.removeItem)
  const removeQuoteDraft = useCartStore((state) => state.removeQuoteDraft)
  const clearCart = useCartStore((state) => state.clearCart)
  const updateItemQuantity = useCartStore((state) => state.updateItemQuantity)
  const setCouponCode = useCartStore((state) => state.setCouponCode)
  const setShippingMethod = useCartStore((state) => state.setShippingMethod)
  const summary = useCartSummary()
  const dtiMeters = dtiOnly && items.length === 1 ? Number(items[0].configuration.meters) : 0
  const dtiPreparation = dtiMeters > 0 ? getDtiPreparationPlan(dtiMeters) : null
  const dtiCutoff = getDtiCutoffStatus()
  const dtiCutoffCopy = dtiCutoff.startsNextWorkingDay
    ? 'Los pedidos recibidos ahora pasan al siguiente día laborable.'
    : 'Los pedidos antes de las 18:30 (Europe/Madrid) cuentan desde el mismo día laborable.'
  const [couponDraft, setCouponDraft] = useState(couponCode)
  const { confirm, info, success, toast, warning } = useLiveToast()
  const pendingArtworkItems = items.filter(
    (item) => item.artwork.acceptance?.acceptanceRequired && !item.artwork.acceptance.clientAccepted && !item.artwork.acceptance.designerHelpRequested,
  )
  const hasItems = items.length > 0 || quoteDrafts.length > 0
  const displayedCount = summary.lineCount + quoteDrafts.length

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
    if (!hasItems) {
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

  const handleApplyCoupon = () => {
    const normalizedCoupon = couponDraft.trim().toUpperCase()
    setCouponCode(normalizedCoupon)

    if (!normalizedCoupon) {
      info('Cupon eliminado', 'El resumen vuelve a mostrarse sin descuentos manuales.', 2200)
      return
    }

    success('Codigo aplicado', `Hemos guardado ${normalizedCoupon} en tu resumen actual.`, 2200)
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
          <div className="premium-panel-header">
            <div>
              <p className="section-label">{dtiOnly ? 'Línea DTI' : 'Items'}</p>
          <h2>{dtiOnly ? 'DTI Innuro listo para revisar.' : 'Productos y proyectos en una sola vista.'}</h2>
            </div>
            <span className="premium-caption">
              {dtiOnly && items.length === 1 ? `${summary.itemCount} línea · ${dtiMeters || '—'} m configurados` : `${displayedCount} elemento(s) · ${quoteDrafts.length} presupuesto(s) a medida`}
            </span>
          </div>

          {!hasItems ? (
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
              {quoteDrafts.map((draft) => (
                <QuoteCartDraftLineItem
                  draft={draft}
                  key={draft.id}
                  onRemove={() => {
                    removeQuoteDraft(draft.id)
                    info('Proyecto retirado', `${draft.productName} salió de tu solicitud.`, 1800)
                  }}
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
          {items.length > 0 ? <CartSummaryPanel
            couponDraft={couponDraft}
            formatCurrency={formatCurrency}
            onCouponApply={handleApplyCoupon}
            onCouponDraftChange={setCouponDraft}
            onShippingChange={setShippingMethod}
            summary={summary}
            dtiPresentation={dtiOnly}
          /> : quoteDrafts.length > 0 ? <article className="content-card quote-cart-summary" aria-live="polite">
            <p className="section-label">Presupuesto a medida</p>
            <h2>El precio se confirma con Ridaos.</h2>
            <p>{quoteDrafts.length} proyecto(s) guardado(s) en este navegador. No hay importe ni envío calculado para estas líneas.</p>
          </article> : <CartSummaryPanel
            couponDraft={couponDraft}
            formatCurrency={formatCurrency}
            onCouponApply={handleApplyCoupon}
            onCouponDraftChange={setCouponDraft}
            onShippingChange={setShippingMethod}
            summary={summary}
            dtiPresentation={dtiOnly}
          />}
          {items.length > 0 && quoteDrafts.length > 0 ? <p className="inline-notice quote-cart-summary__notice">Los presupuestos a medida se conservan en este carrito, pero no se incluyen en el total DTI ni pasan al checkout de pago.</p> : null}

          <article className="content-card premium-cart-cta" data-animate="panel" data-cursor-zone="conversion">
            <p className="section-label">Siguiente paso</p>
              <h3>{quoteDrafts.length > 0 ? 'Compra directa y presupuesto mantienen pasos separados.' : dtiOnly ? 'Archivo, revisión y pago siguen siendo pasos distintos.' : 'Confirma tu pedido sin perder contexto.'}</h3>
            <ul className="hint-list">
                {items.length === 0 && quoteDrafts.length > 0 ? <>
                  <li>El resumen conserva las opciones en este navegador; no se ha enviado al equipo.</li>
                  <li>El coste y el plazo se confirmarán en un presupuesto.</li>
                  <li>Los archivos no se guardan en la solicitud; adjúntalos al abrir el formulario.</li>
                </> : dtiOnly ? <>
                <li>PNG y PDF pasan validación técnica en servidor antes de impresión directa.</li>
                <li>AI, PSD, SVG y CDR requieren revisión profesional antes de aprobar producción.</li>
                <li>La preparación del taller y el transporte mantienen plazos separados.</li>
              </> : <>
              <li>El checkout mantiene entrega, cupon y lectura del pedido sin rehacer tu configuracion.</li>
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
                disabled={!hasItems}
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
              {items.length > 0 ? <a
                className="action-button action-link-button"
                data-cursor="sales"
                onClick={() => success('Resumen preparado', 'La compra directa DTI sigue al checkout separado.', 1800)}
                href={publicRoutes.checkout}
              >
                {dtiOnly ? 'Continuar con DTI' : pricingContent.cart.checkoutLabel}
              </a> : quoteDrafts.length > 0 ? <a
                className="action-button action-link-button"
                data-cursor="sales"
                href={getQuoteDraftHref(quoteDrafts[0].serviceKey, quoteDrafts[0].id)}
              >
                Preparar presupuesto
              </a> : <span className="action-button action-link-button is-disabled" aria-disabled="true">El carrito está vacío</span>}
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
