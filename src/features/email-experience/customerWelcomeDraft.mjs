const escapeHtml = (value) => String(value ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;')

/** Local account-onboarding draft. It has no transport and never sends. */
export function renderCustomerWelcomeDraft({ displayName = '' } = {}) {
  const name = String(displayName).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 80)
  const greeting = name ? `Hola, ${name}` : 'Te damos la bienvenida'
  const subject = 'Tu cuenta de RIDAOS PRINT está preparada'
  const body = 'Desde tu cuenta podrás consultar los pedidos que se vinculen de forma segura a tu perfil y gestionar tus datos cuando esa experiencia esté disponible.'

  return Object.freeze({
    category: 'transactional',
    requiresMarketingConsent: false,
    sendable: false,
    templateKey: 'customer_welcome',
    subject,
    text: `${greeting}\n\n${body}\n\nRidaos Print`,
    html: `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><title>${escapeHtml(subject)}</title><style>:root{color-scheme:light dark}body{margin:0;background:#f3f4f1;color:#171a18;font:16px/1.6 Arial,sans-serif}.email{box-sizing:border-box;max-width:600px;margin:0 auto;padding:32px 20px}.card{padding:28px;border:1px solid #d6dad5;border-radius:20px;background:#fff}.brand{margin:0;color:#627100;font-size:13px;font-weight:700;letter-spacing:.12em}.card h1{margin:14px 0 12px;font-size:26px;line-height:1.2}.card p{margin:0 0 16px}.note{color:#59615d;font-size:13px}@media(prefers-color-scheme:dark){body{background:#101212;color:#f5f7f5}.card{border-color:#343838;background:#191c1b}.brand{color:#c6ff00}.note{color:#aab2b0}}@media(max-width:480px){.email{padding:16px 12px}.card{padding:22px 18px}.card h1{font-size:23px}}</style></head><body><main class="email"><article class="card"><p class="brand">RIDAOS PRINT</p><h1>${escapeHtml(greeting)}</h1><p>${escapeHtml(body)}</p><p class="note">Borrador local de bienvenida. No se ha enviado ninguna comunicación.</p></article></main></body></html>`,
  })
}
