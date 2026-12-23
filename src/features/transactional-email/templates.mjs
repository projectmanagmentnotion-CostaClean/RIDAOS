const escapeHtml = (value) => String(value ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;')

function renderMessage({ subject, heading, intro, referenceLabel, reference, detail }) {
  const safeHeading = escapeHtml(heading)
  const safeIntro = escapeHtml(intro)
  const safeReferenceLabel = escapeHtml(referenceLabel)
  const safeReference = escapeHtml(reference)
  const safeDetail = escapeHtml(detail)

  return {
    subject,
    text: `${heading}\n\n${intro}\n\n${referenceLabel}: ${reference}\n\n${detail}\n\nRIDAOS PRINT`,
    html: `<!doctype html><html lang="es"><body style="margin:0;background:#080909;color:#f0f1ec;font-family:Arial,sans-serif"><main style="max-width:600px;margin:0 auto;padding:32px 20px"><p style="color:#e2ff41;letter-spacing:.12em;font-size:12px">RIDAOS PRINT</p><h1 style="font-size:28px;line-height:1.2">${safeHeading}</h1><p style="font-size:16px;line-height:1.6;color:#c5cbc5">${safeIntro}</p><p style="padding:16px;border:1px solid #444a46;border-radius:12px"><strong>${safeReferenceLabel}:</strong> ${safeReference}</p><p style="font-size:14px;line-height:1.6;color:#c5cbc5">${safeDetail}</p></main></body></html>`,
  }
}

export function renderQuoteReceived({ requestReference }) {
  return renderMessage({
    subject: 'Hemos recibido tu solicitud de presupuesto · Ridaos Print',
    heading: 'Solicitud recibida',
    intro: 'El equipo de Ridaos ha recibido tu solicitud y revisará la configuración indicada.',
    referenceLabel: 'Referencia',
    reference: requestReference,
    detail: 'Este mensaje confirma la recepción de la solicitud. No confirma precio, plazo, disponibilidad ni inicio de producción.',
  })
}

export function renderOrderCreated({ orderReference, nextStep }) {
  return renderMessage({
    subject: 'Tu pedido Ridaos está registrado',
    heading: 'Pedido registrado',
    intro: 'Hemos registrado el pedido indicado a continuación.',
    referenceLabel: 'Pedido',
    reference: orderReference,
    detail: nextStep,
  })
}

export function renderPaymentConfirmed({ orderReference, confirmedTotal }) {
  return renderMessage({
    subject: 'Pago confirmado · Ridaos Print',
    heading: 'Pago confirmado',
    intro: `El sistema de pago ha confirmado ${confirmedTotal} para el pedido indicado a continuación.`,
    referenceLabel: 'Pedido',
    reference: orderReference,
    detail: 'La confirmación de pago no representa por sí sola la aprobación técnica del archivo ni la autorización de producción.',
  })
}
