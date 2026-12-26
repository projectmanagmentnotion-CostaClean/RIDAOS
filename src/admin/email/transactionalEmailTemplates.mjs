const templates = [
  {
    id: 'quote-received',
    label: 'Solicitud de presupuesto recibida',
    subject: 'Hemos recibido tu solicitud de presupuesto',
    preheader: 'Revisaremos los datos y nos pondremos en contacto contigo.',
    paragraphs: [
      'Hola, {customerName}.',
      'Hemos recibido tu solicitud sobre {productName}. El equipo de Ridaos Print revisará la información y se pondrá en contacto contigo para continuar.',
      'Esta recepción no confirma un pedido, un precio, un plazo de producción ni un pago.',
    ],
  },
  {
    id: 'dti-order-received',
    label: 'Pedido DTI recibido',
    subject: 'Hemos recibido tu pedido DTI',
    preheader: 'El pedido y la revisión técnica del archivo son pasos separados.',
    paragraphs: [
      'Hola, {customerName}.',
      'Hemos registrado el pedido {orderReference} de {productName}.',
      'La revisión técnica del archivo sigue pendiente. La recepción del pedido no autoriza la producción ni confirma un pago.',
    ],
  },
  {
    id: 'payment-confirmed',
    label: 'Pago confirmado',
    subject: 'Pago confirmado para tu pedido',
    preheader: 'La confirmación del pago no sustituye la revisión técnica.',
    paragraphs: [
      'Hola, {customerName}.',
      'El pago del pedido {orderReference} de {productName} se ha confirmado.',
      'La revisión técnica del archivo y la autorización de producción se gestionan por separado.',
    ],
  },
]

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export function listTransactionalEmailTemplates() {
  return templates
}

export function renderTransactionalEmailTemplate(templateId, data) {
  const template = templates.find((candidate) => candidate.id === templateId)
  if (!template) throw new Error('Plantilla transaccional desconocida.')

  const replacements = {
    customerName: String(data.customerName ?? '').trim(),
    orderReference: String(data.orderReference ?? '').trim(),
    productName: String(data.productName ?? '').trim(),
  }
  const interpolate = (value) => value.replace(/\{(customerName|orderReference|productName)\}/g, (_match, key) => replacements[key])
  const paragraphs = template.paragraphs.map(interpolate)

  return {
    subject: template.subject,
    preheader: template.preheader,
    paragraphs,
    html: `<div><p>${paragraphs.map(escapeHtml).join('</p><p>')}</p></div>`,
  }
}
