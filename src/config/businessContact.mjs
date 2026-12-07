export const businessContact = Object.freeze({
  email: 'tiendaridaosprint@gmail.com',
  phone: '+34 625 660 343',
  phoneUri: '+34625660343',
  whatsappNumber: '34625660343',
  address: 'Carrer d’Aragó 423, 08013 Barcelona',
  hours: '09:30–18:30',
  appointmentOnly: true,
  graphicDesignRate: '35 €/h + IVA',
})

export function getWhatsAppHref(message = '') {
  const text = String(message ?? '').trim()
  return `https://wa.me/${businessContact.whatsappNumber}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}

export function getQuoteMailtoHref({ service = '', details = '', width = '', height = '', fileName = '' } = {}) {
  const body = [
    'Hola, quiero solicitar un presupuesto.',
    '',
    service ? `Servicio: ${service}` : '',
    details ? `Detalles: ${details}` : '',
    width ? `Ancho: ${width}` : '',
    height ? `Alto: ${height}` : '',
    fileName ? `Referencia para adjuntar manualmente: ${fileName}` : '',
    '',
    'Confirmaré el envío desde mi aplicación de correo.',
  ].filter(Boolean).join('\n')
  const subject = service ? `Presupuesto · ${service}` : 'Solicitud de presupuesto · Ridaos Print'
  return `mailto:${businessContact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

export function getQuoteWhatsAppHref({ service = '', details = '', width = '', height = '', fileName = '' } = {}) {
  const lines = [
    'Hola, quiero solicitar un presupuesto.',
    service ? `Servicio: ${service}` : '',
    details ? `Detalles: ${details}` : '',
    width ? `Ancho: ${width}` : '',
    height ? `Alto: ${height}` : '',
    fileName ? `Tengo una referencia para adjuntar manualmente: ${fileName}` : '',
    'Confirmar alcance, instalación y desplazamiento según el proyecto.',
  ].filter(Boolean)
  return getWhatsAppHref(lines.join('\n'))
}
