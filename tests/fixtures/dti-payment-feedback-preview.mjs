import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { DtiPaymentFeedback } from '../../src/features/dtf/DtiPaymentFeedback.mjs'
import { getDtiPaymentResultMessage } from '../../src/features/dtf/dtiPaymentResult.mjs'

const scenarios = [
  ['Pago confirmado (solo mensaje de Stripe TEST)', { paymentIntent: { status: 'succeeded' } }],
  ['Pago en procesamiento', { paymentIntent: { status: 'processing' } }],
  ['Acción adicional requerida', { paymentIntent: { status: 'requires_action' } }],
  ['Método de pago no confirmado', { paymentIntent: { status: 'requires_payment_method' } }],
  ['Intento cancelado', { paymentIntent: { status: 'canceled' } }],
  ['Error de validación simulado', { error: { message: 'Error de prueba' } }],
]

const states = document.querySelector('#states')
const root = createRoot(states)
root.render(createElement('div', null, scenarios.map(([label, result]) => {
  const feedback = getDtiPaymentResultMessage(result)
  return createElement('section', { className: 'qa-state', key: label },
    createElement('h2', null, label),
    createElement('p', { className: 'qa-label' }, feedback.kind),
    createElement(DtiPaymentFeedback, { message: feedback.message }),
  )
})))
