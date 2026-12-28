import { useEffect, useRef } from 'react'
import { getPublicHref } from '../../../lib/navigation'
import { pricingContent } from '../../../content'
import { useCartStore } from '../../../store/useCartStore'
import { usePublicationPolicy } from '../../../config/publicationContext'
import { useCartSummary } from '../hooks/useCartSummary'
import { isDtiCart } from '../../dtf/dtiCheckout'
import { CartLineItem } from './CartLineItem'
import './CartDrawer.css'

type CartDrawerProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const formatCurrency = (value: number) => new Intl.NumberFormat(pricingContent.locale, {
  style: 'currency',
  currency: pricingContent.currency,
}).format(value)

export function CartDrawer({ open, onOpenChange }: CartDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const closeButtonRef = useRef<HTMLButtonElement | null>(null)
  const publicationPolicy = usePublicationPolicy()
  const items = useCartStore((state) => state.items)
  const removeItem = useCartStore((state) => state.removeItem)
  const updateItemQuantity = useCartStore((state) => state.updateItemQuantity)
  const beginEditingItem = useCartStore((state) => state.beginEditingItem)
  const summary = useCartSummary({ couponsEnabled: !isDtiCart(items) })
  const itemCountLabel = `${items.length} ${items.length === 1 ? 'línea' : 'líneas'}`
  const vatAlreadyIncluded = summary.items.length > 0
    && summary.items.every((item) => item.pricing.vatIncluded)
    && summary.shipping.vatIncluded

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open && !dialog.open) {
      dialog.showModal()
      closeButtonRef.current?.focus()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  return (
    <dialog
      id="commerce-cart-drawer"
      aria-describedby="commerce-cart-description"
      aria-labelledby="commerce-cart-title"
      className="commerce-cart-drawer"
      onCancel={() => onOpenChange(false)}
      onClick={(event) => {
        if (event.target === event.currentTarget) onOpenChange(false)
      }}
      onClose={() => onOpenChange(false)}
      ref={dialogRef}
    >
      <div className="commerce-cart-drawer__panel">
        <header className="commerce-cart-drawer__header">
          <div>
            <p className="section-label">RIDAOS PRINT · CARRITO</p>
            <h2 id="commerce-cart-title">Tu pedido</h2>
            <p id="commerce-cart-description">Revisa las líneas, opciones, referencias de archivo y el total antes de continuar.</p>
          </div>
          <button
            aria-label="Cerrar carrito"
            className="commerce-cart-drawer__close"
            onClick={() => onOpenChange(false)}
            ref={closeButtonRef}
            type="button"
          >
            <span aria-hidden="true">×</span>
          </button>
        </header>

        {items.length > 0 ? (
          <>
            <p className="commerce-cart-drawer__count" aria-live="polite">{itemCountLabel} en el pedido</p>
            <section className="commerce-cart-drawer__items" aria-label="Productos del carrito">
              {items.map((item) => (
                <CartLineItem
                  dtiPresentation={publicationPolicy.dtiOnlyMode}
                  formatCurrency={formatCurrency}
                  item={item}
                  key={item.id}
                  onQuantityChange={(quantity) => updateItemQuantity(item.id, quantity)}
                  onEdit={() => {
                    beginEditingItem(item.id)
                    onOpenChange(false)
                  }}
                  onRemove={() => removeItem(item.id)}
                />
              ))}
            </section>

            <footer className="commerce-cart-drawer__footer">
              <dl className="commerce-cart-drawer__breakdown">
                <div>
                  <dt>Productos · IVA incluido cuando aplica</dt>
                  <dd>{formatCurrency(summary.subtotal)}</dd>
                </div>
                <div>
                  <dt>
                    <span>{summary.shipping.label}</span>
                    <small>{summary.shipping.eta}</small>
                  </dt>
                  <dd>{summary.shipping.requiresQuote ? 'A confirmar' : formatCurrency(summary.shipping.price)}</dd>
                </div>
                {summary.coupon ? <div>
                  <dt>Cupón · {summary.coupon.code}</dt>
                  <dd>−{formatCurrency(summary.couponDiscount)}</dd>
                </div> : null}
                <div>
                  <dt>{vatAlreadyIncluded ? 'IVA incluido' : 'IVA estimado'}</dt>
                  <dd>{formatCurrency(summary.taxes)}</dd>
                </div>
              </dl>
              <div aria-atomic="true" aria-live="polite" className="commerce-cart-drawer__total">
                <span>Total estimado · IVA incluido cuando aplica</span>
                <strong>{formatCurrency(summary.total)}</strong>
              </div>
              <a
                className="action-button action-link-button commerce-cart-drawer__checkout"
                href={getPublicHref('checkout')}
                onClick={() => onOpenChange(false)}
              >
                Continuar al checkout <span aria-hidden="true">→</span>
              </a>
              <a
                className="commerce-cart-drawer__full-cart"
                href={getPublicHref('carrito')}
                onClick={() => onOpenChange(false)}
              >
                Ver carrito completo
              </a>
              <p>Este resumen es estimado hasta el checkout. La validación del archivo, los presupuestos y el pago mantienen sus pasos separados.</p>
            </footer>
          </>
        ) : (
          <div className="commerce-cart-drawer__empty">
            <span className="commerce-cart-drawer__empty-mark" aria-hidden="true">R</span>
            <h3>Tu carrito está vacío</h3>
            <p>Configura un producto para ver aquí sus opciones y el precio estimado.</p>
            <a
              className="action-button action-link-button commerce-cart-drawer__checkout"
              href={getPublicHref(publicationPolicy.dtiOnlyMode ? 'dtf' : 'catalogo')}
              onClick={() => onOpenChange(false)}
            >
              {publicationPolicy.dtiOnlyMode ? 'Configurar DTI Innuro' : 'Explorar catálogo'}
            </a>
          </div>
        )}
      </div>
    </dialog>
  )
}
