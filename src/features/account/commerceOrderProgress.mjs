const ORDER_STEPS = Object.freeze([
  'Solicitud',
  'Revisión',
  'Pago',
  'Producción',
  'Cierre',
])

const ORDER_STEP_INDEX = Object.freeze({
  awaiting_artwork: 0,
  awaiting_review: 1,
  awaiting_payment: 2,
  paid: 2,
  in_production: 3,
  completed: 4,
})

export function getCommerceOrderProgress(status) {
  if (status === 'cancelled') return { kind: 'cancelled', label: 'Pedido cancelado' }
  const activeIndex = ORDER_STEP_INDEX[status]
  if (!Number.isInteger(activeIndex)) return { kind: 'unknown', label: 'Estado pendiente de revisión' }
  return {
    kind: 'active',
    activeIndex,
    activeLabel: ORDER_STEPS[activeIndex],
    steps: ORDER_STEPS,
  }
}
