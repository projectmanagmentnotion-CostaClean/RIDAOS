const statusMilestones = {
  awaiting_artwork: { id: 'artwork', label: 'Archivo pendiente' },
  awaiting_artwork_review: { id: 'technical-review', label: 'Revisión técnica pendiente' },
  awaiting_manual_timeline: { id: 'lead-time', label: 'Plazo bajo consulta' },
  awaiting_payment: { id: 'payment', label: 'Pago pendiente de confirmación' },
  paid_awaiting_technical_review: { id: 'technical-review', label: 'Pago confirmado · revisión técnica pendiente' },
  queued_for_production: { id: 'production-queue', label: 'Aprobado · pendiente de producción' },
  in_production: { id: 'production', label: 'En producción' },
  quality_control: { id: 'quality-control', label: 'Control de calidad' },
  rework_required: { id: 'rework', label: 'Ajuste de producción' },
  preparing_dispatch: { id: 'preparing-dispatch', label: 'Preparando entrega' },
  ready_for_dispatch: { id: 'ready-for-dispatch', label: 'Listo para envío' },
  dispatched: { id: 'dispatched', label: 'Despachado' },
  ready_for_pickup: { id: 'ready-for-pickup', label: 'Listo para recoger' },
  picked_up: { id: 'picked-up', label: 'Recogido' },
  cancelled: { id: 'cancelled', label: 'Cancelado' },
}
const milestoneOrder = [
  'received', 'paid', 'artwork', 'technical-review', 'lead-time', 'payment', 'production-queue',
  'production', 'quality-control', 'rework', 'preparing-dispatch', 'ready-for-dispatch',
  'ready-for-pickup', 'dispatched', 'picked-up', 'cancelled',
]

/** @param {import('./useDtiGuestOrder').DtiGuestOrder['order']} order */
export function getDtiConfirmedMilestones(order) {
  const milestones = new Map([
    ['received', { id: 'received', label: 'Pedido registrado', date: order.createdAt, current: false }],
  ])

  if (order.paymentStatus === 'paid') {
    milestones.set('paid', { id: 'paid', label: 'Pago confirmado', date: null, current: false })
  }

  const confirmedTimestampStages = [
    ['productionStartedAt', 'production', 'Producción iniciada'],
    ['qualityControlCompletedAt', 'quality-control', 'Control de calidad'],
    ['dispatchReadyAt', order.shippingMethod === 'pickup' ? 'ready-for-pickup' : 'ready-for-dispatch', order.shippingMethod === 'pickup' ? 'Listo para recoger' : 'Listo para envío'],
    ['dispatchedAt', 'dispatched', 'Despachado'],
    ['pickedUpAt', 'picked-up', 'Recogido'],
  ]
  for (const [field, id, label] of confirmedTimestampStages) {
    if (order[field]) milestones.set(id, { id, label, date: order[field], current: false })
  }

  const current = statusMilestones[order.status]
  if (current) {
    const existing = milestones.get(current.id)
    milestones.set(current.id, {
      ...current,
      date: existing?.date ?? (current.id === 'production' ? order.productionStartedAt
        : current.id === 'quality-control' ? order.qualityControlCompletedAt
          : current.id === 'ready-for-dispatch' || current.id === 'ready-for-pickup' ? order.dispatchReadyAt
            : current.id === 'dispatched' ? order.dispatchedAt
              : current.id === 'picked-up' ? order.pickedUpAt : null),
      current: true,
    })
  }

  return [...milestones.values()].sort((left, right) => milestoneOrder.indexOf(left.id) - milestoneOrder.indexOf(right.id))
}

export function getDtiStatusLabel(status) {
  return statusMilestones[status]?.label ?? 'Estado actualizado'
}

export function getDtiCheckoutOrderStatusLabel(status, artworkValidation) {
  if (status === 'awaiting_artwork') {
    const artworkLabels = {
      pending_upload: 'Esperando el archivo',
      pending_server_validation: 'Archivo recibido · validación técnica en curso',
      passed: 'Archivo recibido · validación técnica superada',
      failed: 'Archivo recibido · requiere corrección',
      manual_review: 'Archivo recibido · revisión profesional pendiente',
    }
    if (artworkLabels[artworkValidation]) return artworkLabels[artworkValidation]
  }

  const labels = {
    awaiting_artwork: 'Esperando el archivo',
    awaiting_artwork_review: 'Revisión inicial del archivo',
    awaiting_manual_timeline: 'Plazo bajo consulta',
    awaiting_payment: 'Pendiente de pago',
    paid_awaiting_technical_review: 'Pago confirmado · revisión técnica pendiente',
    queued_for_production: 'Aprobado · pendiente de producción',
    in_production: 'En producción',
    quality_control: 'Control de calidad',
    rework_required: 'Ajuste de producción',
    preparing_dispatch: 'Preparando el pedido',
    ready_for_dispatch: 'Listo para envío',
    dispatched: 'Despachado',
    ready_for_pickup: 'Listo para recoger en Barcelona',
    picked_up: 'Recogido',
    cancelled: 'Cancelado',
  }
  return labels[status] ?? 'En revisión por el equipo'
}

export function getDtiArtworkValidationLabel(validation) {
  const labels = {
    pending_upload: 'Archivo pendiente de subida',
    pending_server_validation: 'Validación técnica en curso',
    passed: 'Validación técnica superada',
    failed: 'Requiere corrección',
    manual_review: 'Revisión profesional necesaria',
  }
  return labels[validation] ?? 'Validación actualizada'
}

export function getDtiArtworkValidationNotes(summary) {
  if (!summary || typeof summary !== 'object') return []
  const notes = []
  if (typeof summary.reason === 'string' && summary.reason.trim()) notes.push(summary.reason.trim())
  if (summary.dimensions && typeof summary.dimensions === 'object') {
    const { width, height, unit } = summary.dimensions
    if (Number.isFinite(width) && Number.isFinite(height)) notes.push(`Dimensiones: ${width} × ${height}${typeof unit === 'string' ? ` ${unit}` : ' px'}`)
  }
  if (summary.reviewRequired === true) notes.push('Requiere revisión profesional')
  return notes
}

export function getDtiAdaptationQuoteStatusLabel(status) {
  const labels = {
    awaiting_customer_approval: 'Pendiente de aprobación del cliente',
    approved: 'Aprobado',
    rejected: 'Rechazado',
    superseded: 'Sustituido por una nueva versión',
    expired: 'Caducado',
  }
  return labels[status] ?? 'Estado del presupuesto actualizado'
}

export function getDtiCheckoutTotalCents(orderTotalCents, productTotalCents, shippingTotalCents, adaptationQuote) {
  const total = Number(orderTotalCents)
  const product = Number(productTotalCents)
  const shipping = Number(shippingTotalCents)
  const quote = adaptationQuote?.status === 'approved' ? Number(adaptationQuote.total_cents) : 0
  if (![total, product, shipping, quote].every(Number.isSafeInteger) || [total, product, shipping, quote].some((value) => value < 0)) return null
  const expected = product + shipping + quote
  return Number.isSafeInteger(expected) && total === expected ? total : null
}
