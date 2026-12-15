import { probeBrevoSandbox } from '../../supabase/functions/_shared/dtiBrevoSandboxProbe.mjs'

const PREVIEW_HOST = 'ridaos-git-f-5942cd-projectmanagmentnotion-costacleans-projects.vercel.app'
const PREVIEW_BRANCH = 'feat/ridaos-cinematic-commerce-phase-01'
const PROBE_ACK = 'sandbox-no-delivery'

function sendJson(response, status, payload) {
  return response.status(status).json(payload)
}

function isAuthorizedPreview(request, env) {
  return env.VERCEL_ENV === 'preview'
    && env.VERCEL_GIT_COMMIT_REF === PREVIEW_BRANCH
    && String(request.headers?.host ?? '').toLowerCase() === PREVIEW_HOST
}

function pageHtml() {
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Prueba Brevo QA · Ridaos</title></head>
<body><main><h1>Prueba sintética Brevo QA</h1><p>La petición usa únicamente datos fijos de prueba, el modo sandbox de no entrega y un destinatario no entregable. No se envía ningún correo.</p><button id="run" type="button">Ejecutar prueba sin entrega</button><p id="status" role="status" aria-live="polite"></p></main>
<script>
const button = document.querySelector('#run');
const status = document.querySelector('#status');
button.addEventListener('click', async () => {
  button.disabled = true;
  status.textContent = 'Validando formato en sandbox…';
  try {
    const response = await fetch('/api/qa/brevo-sandbox-probe', {
      method: 'POST',
      headers: { 'X-Ridaos-QA-Probe': '${PROBE_ACK}' },
    });
    const result = await response.json();
    status.textContent = result.status === 'accepted_no_delivery'
      ? 'Brevo aceptó el formato. No se entregó ningún correo.'
      : 'La prueba no pudo completarse (HTTP ' + response.status + (Number.isInteger(result.providerStatus) ? ', Brevo ' + result.providerStatus : '') + '). No se solicitó entrega real.';
  } catch {
    status.textContent = 'No se pudo completar la petición. No se entregó ningún correo.';
  } finally {
    button.disabled = false;
  }
});
</script></body></html>`
}

export function createBrevoSandboxProbeHandler({ env = process.env, probe = probeBrevoSandbox } = {}) {
  return async function handleBrevoSandboxProbe(request, response) {
    response.setHeader('Cache-Control', 'no-store')
    response.setHeader('X-Content-Type-Options', 'nosniff')
    response.setHeader('Referrer-Policy', 'no-referrer')
    response.setHeader('Vary', 'Origin')

    if (!isAuthorizedPreview(request, env)) return sendJson(response, 404, { code: 'not_found' })

    if (request.method === 'GET') {
      response.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'")
      response.setHeader('Content-Type', 'text/html; charset=utf-8')
      return response.status(200).send(pageHtml())
    }

    if (request.method !== 'POST') {
      response.setHeader('Allow', 'GET, POST')
      return sendJson(response, 405, { code: 'method_not_allowed' })
    }
    const expectedOrigin = `https://${PREVIEW_HOST}`
    if (request.headers?.origin !== expectedOrigin || request.headers?.['x-ridaos-qa-probe'] !== PROBE_ACK) {
      return sendJson(response, 403, { code: 'probe_not_authorized' })
    }

    const apiKey = env.QUOTE_EMAIL_API_KEY
    if (typeof apiKey !== 'string' || apiKey.trim().length === 0) {
      return sendJson(response, 503, { code: 'sandbox_probe_unavailable' })
    }

    try {
      const result = await probe({ apiKey })
      return result?.ok
        ? sendJson(response, 200, { status: 'accepted_no_delivery' })
        : sendJson(response, 502, { code: 'sandbox_probe_failed', providerStatus: result?.status ?? null })
    } catch {
      return sendJson(response, 502, { code: 'sandbox_probe_failed' })
    }
  }
}

export default createBrevoSandboxProbeHandler()
