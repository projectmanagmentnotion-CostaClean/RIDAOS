const templates = Object.freeze({
  order_received: Object.freeze({
    subject: 'Hemos recibido tu solicitud de pedido',
    preheader: 'Consulta el estado registrado de tu pedido.',
    heading: 'Solicitud recibida',
    body: 'La solicitud consta en el estado indicado abajo. Esta vista previa no confirma disponibilidad, importe definitivo ni inicio de producción.',
  }),
  artwork_received: Object.freeze({
    subject: 'Hemos recibido tu archivo',
    preheader: 'La recepción del archivo no sustituye la revisión técnica.',
    heading: 'Archivo recibido',
    body: 'El archivo asociado a la línea se ha recibido. La comprobación técnica y cualquier revisión profesional siguen sus propios estados.',
  }),
  artwork_review: Object.freeze({
    subject: 'Tu archivo requiere revisión',
    preheader: 'La revisión técnica tiene un estado propio.',
    heading: 'Revisión del archivo',
    body: 'La línea requiere revisión profesional antes de autorizar su producción. La aceptación del cliente y el pago son pasos separados.',
  }),
  artwork_approved: Object.freeze({
    subject: 'El arte ha superado la revisión registrada',
    preheader: 'La revisión técnica no confirma por sí sola el pago.',
    heading: 'Revisión registrada',
    body: 'El estado de revisión del arte se ha actualizado. La aceptación del cliente, los presupuestos y el pago conservan sus propios estados.',
  }),
  quote_ready: Object.freeze({
    subject: 'Tu presupuesto está listo para revisar',
    preheader: 'Revisa el importe y acepta el presupuesto antes del pago.',
    heading: 'Presupuesto disponible',
    body: 'Puedes revisar la propuesta asociada a esta línea. El pago y la producción permanecen pendientes hasta que se registre la aceptación requerida.',
  }),
  payment_confirmed: Object.freeze({
    subject: 'Pago confirmado',
    preheader: 'El estado de pago procede de la confirmación del sistema de pagos.',
    heading: 'Pago confirmado',
    body: 'El sistema de pagos ha registrado la confirmación correspondiente a este pedido.',
  }),
  production_started: Object.freeze({
    subject: 'La producción ha comenzado',
    preheader: 'Consulta el estado registrado de tu pedido.',
    heading: 'Producción iniciada',
    body: 'La producción de este pedido figura como iniciada. Cualquier plazo de preparación y transporte debe mostrarse por separado y proceder de datos confirmados.',
  }),
  order_dispatched: Object.freeze({
    subject: 'Tu pedido ha sido despachado',
    preheader: 'Consulta el seguimiento cuando el transportista lo facilite.',
    heading: 'Pedido despachado',
    body: 'El pedido consta como despachado. El seguimiento del transporte solo debe mostrarse cuando exista una referencia confirmada.',
  }),
  ready_for_pickup: Object.freeze({
    subject: 'Tu pedido está listo para recogida',
    preheader: 'Comprueba la ubicación y el horario confirmados antes de acudir.',
    heading: 'Listo para recogida',
    body: 'El pedido figura como preparado para recogida. Consulta la ubicación y el horario confirmados en el canal de seguimiento del pedido.',
  }),
  order_picked_up: Object.freeze({
    subject: 'Recogida registrada',
    preheader: 'Gracias por confiar en Ridaos Print.',
    heading: 'Pedido recogido',
    body: 'La recogida figura como registrada. Gracias por confiar en Ridaos Print.',
  }),
  thank_you: Object.freeze({
    subject: 'Gracias por tu pedido',
    preheader: 'Gracias por confiar en Ridaos Print.',
    heading: 'Gracias',
    body: 'Gracias por confiar en Ridaos Print. Este borrador no incluye beneficios, descuentos ni invitaciones comerciales.',
  }),
})

const escapeHtml = (value) => String(value ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;')

const cleanText = (value, limit) => String(value ?? '')
  .replace(/[\u0000-\u001f\u007f]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()
  .slice(0, limit)

/** Local transaction-preview renderer only. It has no provider or delivery adapter. */
export function renderCommerceTransactionalDraft({ templateKey, displayName = '', orderReference = '', stateLabel = '' } = {}) {
  const template = templates[templateKey]
  if (!template) throw new TypeError('Unsupported transactional draft')

  const safeName = cleanText(displayName, 80)
  const safeReference = cleanText(orderReference, 80)
  const safeState = cleanText(stateLabel, 80)
  const greeting = safeName ? `Hola, ${safeName}` : 'Hola'
  const referenceLine = safeReference ? `Referencia: ${safeReference}` : ''
  const stateLine = safeState ? `Estado registrado: ${safeState}` : ''
  const contextText = [referenceLine, stateLine].filter(Boolean).join('\n')
  const htmlContext = [referenceLine, stateLine]
    .filter(Boolean)
    .map((line) => `<p class="context">${escapeHtml(line)}</p>`)
    .join('')

  return Object.freeze({
    category: 'transactional',
    requiresMarketingConsent: false,
    sendable: false,
    requiresServerEvent: true,
    templateKey,
    subject: template.subject,
    text: `${greeting}\n\n${template.body}${contextText ? `\n\n${contextText}` : ''}\n\nVista previa local: no se ha enviado ninguna comunicación.\n\nRidaos Print`,
    html: `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><title>${escapeHtml(template.subject)}</title><style>:root{color-scheme:light dark}body{margin:0;background:#f3f4f1;color:#171a18;font:16px/1.6 Arial,sans-serif}.email{box-sizing:border-box;max-width:600px;margin:0 auto;padding:32px 20px}.card{padding:28px;border:1px solid #d6dad5;border-radius:20px;background:#fff}.brand{margin:0;color:#627100;font-size:13px;font-weight:700;letter-spacing:.12em}.preheader{margin:14px 0 0;color:#5e6662;font-size:14px}.card h1{margin:10px 0 12px;font-size:26px;line-height:1.2}.card p{margin:0 0 16px}.context{padding:10px 12px;border-radius:10px;background:#f1f3eb}.preview-note{margin:18px 0 0;color:#59615d;font-size:13px}@media(prefers-color-scheme:dark){body{background:#101212;color:#f5f7f5}.card{border-color:#343838;background:#191c1b}.brand{color:#c6ff00}.preheader,.preview-note{color:#aab2b0}.context{background:#242827}}@media(max-width:480px){.email{padding:16px 12px}.card{padding:22px 18px}.card h1{font-size:23px}}</style></head><body><main class="email"><article class="card"><p class="brand">RIDAOS PRINT</p><p class="preheader">${escapeHtml(template.preheader)}</p><h1>${escapeHtml(template.heading)}</h1><p>${escapeHtml(greeting)}. ${escapeHtml(template.body)}</p>${htmlContext}</article><p class="preview-note">Vista previa local de plantilla transaccional. No se ha enviado ninguna comunicación.</p></main></body></html>`,
  })
}

export const commerceTransactionalTemplateKeys = Object.freeze(Object.keys(templates))
