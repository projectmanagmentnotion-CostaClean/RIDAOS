export const businessContact = Object.freeze({
  email: 'tiendaridaosprint@gmail.com',
  phone: '+34 625 660 343',
  phoneUri: '+34625660343',
  whatsappNumber: '34625660343',
  address: 'Carrer d’Aragó 423, 08013 Barcelona',
  googleMapsPlaceUrl: 'https://www.google.com/maps/place/Ridao%27s+Print+-+Rotulaci%C3%B3n+de+Veh%C3%ADculos,+Wrapping,+Vinilado+y+Letreros+Publicitarios+en+Barcelona/@41.4015088,2.1768988,17z/data=!3m1!4b1!4m6!3m5!1s0x12a4a3f947e746d7:0xaed288c76286ba27!8m2!3d41.4015088!4d2.1768988!16s%2Fg%2F11vp_q9pj3',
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
