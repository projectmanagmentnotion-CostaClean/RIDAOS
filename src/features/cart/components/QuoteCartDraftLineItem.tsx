import type { QuoteCartDraft } from '../types/cart.types'
import { getQuoteDraftHref } from '../../../lib/navigation'

type QuoteCartDraftLineItemProps = {
  draft: QuoteCartDraft
  onRemove: () => void
}

export function QuoteCartDraftLineItem({ draft, onRemove }: QuoteCartDraftLineItemProps) {
  const quoteHref = getQuoteDraftHref(draft.serviceKey, draft.id)

  return (
    <article className="cart-item-card premium-cart-item quote-cart-draft" data-cursor="interest">
      <div className="cart-item-header">
        <div>
          <p className="section-label">Proyecto · presupuesto a medida</p>
          <h3>{draft.productName}</h3>
        </div>
        <button
          aria-label={`Quitar ${draft.productName} de la solicitud`}
          className="action-button action-button-muted action-button-small"
          onClick={onRemove}
          type="button"
        >
          Quitar
        </button>
      </div>
      <p className="quote-cart-draft__price">Precio y plazo: se confirman mediante presupuesto.</p>
      {draft.selectedOptions.length > 0 ? (
        <ul className="quote-cart-draft__options" aria-label="Configuración elegida">
          {draft.selectedOptions.map((option) => <li key={option}>{option}</li>)}
        </ul>
      ) : <p className="quote-cart-draft__options">Aún no hay opciones configuradas.</p>}
      <p className="quote-cart-draft__privacy">
        Este resumen se conserva en este navegador. No se envió nada y los archivos no se guardan aquí.
      </p>
      <div className="form-actions">
        <a className="action-button action-link-button" href={quoteHref}>Preparar presupuesto</a>
        <a className="action-button action-button-muted action-link-button" href={draft.productHref}>Volver al producto</a>
      </div>
    </article>
  )
}
