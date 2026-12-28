const drafts = Object.freeze({
  club_news: Object.freeze({
    subject: 'Novedades de RIDAOS Club',
    preheader: 'Noticias y novedades de Ridaos Print.',
    heading: 'Novedades de RIDAOS Club',
    body: 'Vista previa comercial: enviar solo a destinatarios que hayan otorgado consentimiento vigente. El programa de puntos y sus beneficios no están activos en esta fase.',
  }),
  birthday: Object.freeze({
    subject: 'Una felicitación de Ridaos Print',
    preheader: 'Un mensaje de cumpleaños de Ridaos Print.',
    heading: '¡Feliz cumpleaños!',
    body: 'Vista previa comercial: enviar solo a destinatarios que hayan otorgado consentimiento vigente. Este mensaje no incluye una recompensa ni un descuento.',
  }),
})

const escapeHtml = (value) => String(value ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;')

function safeUnsubscribeUrl(value, allowedOrigin) {
  let url
  let origin
  try {
    url = new URL(String(value ?? ''))
    origin = new URL(String(allowedOrigin ?? ''))
  } catch {
    throw new TypeError('An HTTPS Ridaos unsubscribe URL and configured origin are required')
  }

  const isPathRoute = url.pathname.replace(/\/$/, '') === '/marketing/baja' && !url.hash
  const hashParts = url.hash ? url.hash.slice(1).split('?') : []
  const isHashRoute = hashParts[0] === '/marketing/baja' && hashParts.length === 2 && !url.search
  const isUnsubscribeRoute = isPathRoute || isHashRoute
  const query = isPathRoute ? url.searchParams : new URLSearchParams(hashParts[1] ?? '')
  const tokenValues = query.getAll('token')
  const hasOnlyOneBoundedToken = [...query.keys()].length === 1
    && tokenValues.length === 1
    && /^[A-Za-z0-9._~-]{1,512}$/.test(tokenValues[0])
  if (
    url.protocol !== 'https:' || origin.protocol !== 'https:'
    || url.origin !== origin.origin
    || url.username || url.password || origin.username || origin.password
    || !isUnsubscribeRoute || !hasOnlyOneBoundedToken
  ) {
    throw new TypeError('An HTTPS Ridaos unsubscribe URL on the configured origin is required')
  }
  return url.toString()
}

/** Render an unconnected marketing draft. This module has no delivery adapter. */
export function renderCommerceMarketingEmailDraft({ templateKey, unsubscribeUrl, allowedOrigin }) {
  const template = drafts[templateKey]
  if (!template) throw new TypeError('Unsupported marketing draft')

  const safeUrl = safeUnsubscribeUrl(unsubscribeUrl, allowedOrigin)
  const unsubscribe = `Para dejar de recibir comunicaciones comerciales, usa este enlace: ${safeUrl}`
  return Object.freeze({
    category: 'marketing',
    requiresConsent: true,
    sendable: false,
    templateKey,
    subject: template.subject,
    text: `${template.heading}\n\n${template.body}\n\n${unsubscribe}\n\nRidaos Print`,
    html: `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><title>${escapeHtml(template.subject)}</title><style>:root{color-scheme:light dark}body{margin:0;background:#f3f4f1;color:#171a18;font:16px/1.6 Arial,sans-serif}.email{box-sizing:border-box;max-width:600px;margin:0 auto;padding:32px 20px}.card{padding:28px;border:1px solid #d6dad5;border-radius:20px;background:#fff}.brand{margin:0;color:#627100;font-size:13px;font-weight:700;letter-spacing:.12em}.preheader{margin:14px 0 0;color:#5e6662;font-size:14px}.card h1{margin:10px 0 12px;font-size:26px;line-height:1.2}.card p{margin:0 0 16px}.footer{margin:18px 0 0;color:#59615d;font-size:13px}.footer a{color:inherit}@media(prefers-color-scheme:dark){body{background:#101212;color:#f5f7f5}.card{border-color:#343838;background:#191c1b}.brand{color:#c6ff00}.preheader,.footer{color:#aab2b0}}@media(max-width:480px){.email{padding:16px 12px}.card{padding:22px 18px}.card h1{font-size:23px}}</style></head><body><main class="email"><article class="card"><p class="brand">RIDAOS PRINT</p><p class="preheader">${escapeHtml(template.preheader)}</p><h1>${escapeHtml(template.heading)}</h1><p>${escapeHtml(template.body)}</p></article><p class="footer">Borrador de plantilla: no se ha enviado ninguna comunicación. <a href="${escapeHtml(safeUrl)}">Vista previa del enlace de baja</a></p></main></body></html>`,
  })
}
