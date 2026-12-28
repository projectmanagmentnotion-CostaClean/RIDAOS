import { getOrderItemSummary } from '../../../lib/products'
import type { CartItem } from '../../../types/ecommerce'
import {
  formatArtworkAcceptanceStatus,
  getArtworkAcceptanceCtaLabel,
  getArtworkAcceptanceDecisionLabel,
} from '../../artwork-upload/utils/formatArtworkAcceptance'
import { getCartItemLineExtras, getCartItemLineSubtotal, getCartItemLineTotal, getItemLineQuantity } from '../utils/cartPricing'
import { getCartLinePreparationNotice } from '../utils/cartLinePreparationNotice.mjs'
import { QuantityStepper } from './QuantityStepper'

type CartLineItemProps = {
  item: CartItem
  formatCurrency: (value: number) => string
  onQuantityChange: (quantity: number) => void
  onRemove: () => void
  onEdit?: () => void
  dtiPresentation?: boolean
}

export function CartLineItem({
  item,
  formatCurrency,
  onQuantityChange,
  onRemove,
  onEdit,
  dtiPresentation = false,
}: CartLineItemProps) {
  const quantity = getItemLineQuantity(item)
  const acceptance = item.artwork.acceptance
  const acceptanceStatus = dtiPresentation
    ? acceptance?.manualReviewRequired
      ? 'Revisión profesional pendiente'
      : 'Validación técnica del servidor pendiente'
    : formatArtworkAcceptanceStatus(acceptance)
  const reviewHref = item.configuration.productHref ?? '#/checkout'
  const canEditConfiguration = !dtiPresentation && Boolean(item.catalogEntryId && item.configuration.options)
  const stickerLabPresentation = item.catalogEntryId === 'pegatina-sin-laminar'
  const preparationNotice = dtiPresentation ? null : getCartLinePreparationNotice(item)

  return (
    <article className={`cart-item-card premium-cart-item${dtiPresentation ? ' dti-cart-item' : ''}`} data-cursor="interest">
      <div className="cart-item-header">
        <div>
          <p className="section-label">{item.productName}</p>
          <h3>{formatCurrency(getCartItemLineTotal(item))}</h3>
        </div>
        <button aria-label={dtiPresentation ? 'Quitar línea DTI Innuro' : `Quitar ${item.productName}`} className="action-button action-button-muted action-button-small" onClick={onRemove} type="button">
          {dtiPresentation ? 'Quitar línea' : 'Quitar'}
        </button>
      </div>

      <div className="premium-cart-item__topline">
        {dtiPresentation
          ? <span className="dti-cart-item__meter">Metraje configurado <strong>{Number(item.configuration.meters)} m</strong></span>
          : <QuantityStepper onChange={onQuantityChange} value={quantity} />}
        <div className="premium-pill-row">
          {item.configuration.urgency ? (
            <span className="premium-pill">{item.configuration.urgency === 'express' ? 'Urgente' : 'Normal'}</span>
          ) : null}
          {item.configuration.turnaroundPreference ? (
            <span className="premium-pill">{item.configuration.turnaroundPreference}</span>
          ) : null}
        </div>
      </div>

      <div className="cart-meta-grid">
        {getOrderItemSummary(item).map((line) => (
          <p key={`${item.id}-${line}`}>{line}</p>
        ))}
      </div>
      {preparationNotice ? <p className="cart-notes" role="note">Preparación de esta línea: {preparationNotice}. Empieza según el corte de las 18:30 Europe/Madrid, tras validar el archivo y confirmar el pago. El transporte se suma aparte.</p> : null}

      <div className="summary-list compact-summary">
        <div className="summary-row">
          <span>Nombre de archivo</span>
          <strong>{item.artwork.fileName}</strong>
        </div>
        <div className="summary-row">
          <span>Estado</span>
          <strong>{acceptanceStatus}</strong>
        </div>
        <div className="summary-row">
          <span>{dtiPresentation ? 'Referencia del cliente' : 'Confirmacion'}</span>
          <strong>{dtiPresentation
            ? acceptance?.clientAccepted ? 'Confirmada' : acceptance?.designerHelpRequested ? 'Ayuda solicitada' : 'Pendiente'
            : getArtworkAcceptanceDecisionLabel(acceptance)}</strong>
        </div>
      </div>

      {item.artwork.previewSummary?.recommendations.length ? (
        <div className="summary-list compact-summary">
          <div className="summary-row">
            <span>{dtiPresentation ? 'Orientación local · no es validación' : 'Guia de archivo'}</span>
            <strong>{item.artwork.previewSummary.estimatedPhysicalSizeLabel}</strong>
          </div>
          {dtiPresentation ? <p className="cart-notes">Esta sugerencia procede de la vista previa local. La validación técnica real sigue pendiente.</p> : <p className="cart-notes">{item.artwork.previewSummary.recommendations[0]?.message}</p>}
        </div>
      ) : null}

      {acceptance?.issues.length ? (
        <div className="summary-list compact-summary">
          <div className="summary-row">
            <span>{dtiPresentation ? 'Aviso de pre-revisión local' : 'Advertencia principal'}</span>
            <strong>{acceptance.issues[0]?.title}</strong>
          </div>
          <p className="cart-notes">{dtiPresentation ? 'Orientación local; no constituye aprobación ni rechazo técnico.' : acceptance.issues[0]?.correctionHint}</p>
        </div>
      ) : null}

      {item.configuration.extras?.length ? (
        <div className="summary-list compact-summary">
          <div className="summary-row">
            <span>Extras activos</span>
            <strong>{item.configuration.extras.join(', ')}</strong>
          </div>
        </div>
      ) : null}

      <div className="summary-list compact-summary">
        <div className="summary-row">
          <span>{dtiPresentation ? 'Precio por metro' : stickerLabPresentation ? 'Precio por unidad' : 'Base'}</span>
          <strong>{stickerLabPresentation
            ? `${new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', minimumFractionDigits: 3, maximumFractionDigits: 3 }).format(item.pricing.unitPrice)} / ud aprox. · IVA incl.`
            : `${formatCurrency(item.pricing.unitPrice)}${dtiPresentation ? ' / m' : ''}${item.pricing.vatIncluded ? ' · IVA incl.' : ''}`}</strong>
        </div>
        <div className="summary-row">
          <span>Subtotal linea</span>
          <strong>{formatCurrency(getCartItemLineSubtotal(item))}</strong>
        </div>
        <div className="summary-row">
          <span>Extras linea</span>
          <strong>{formatCurrency(getCartItemLineExtras(item))}</strong>
        </div>
      </div>

      {!acceptance?.clientAccepted ? (
        <div className="catalog-cta-row">
          <a className="card-link" href={reviewHref}>
            {dtiPresentation ? 'Volver al configurador DTI' : getArtworkAcceptanceCtaLabel(acceptance)}
          </a>
        </div>
      ) : null}

      {canEditConfiguration ? (
        <div className="catalog-cta-row">
          <a className="card-link" href={reviewHref} onClick={onEdit}>Editar configuración</a>
        </div>
      ) : null}

      {item.configuration.notes ? <p className="cart-notes">Notas: {item.configuration.notes}</p> : null}
    </article>
  )
}
