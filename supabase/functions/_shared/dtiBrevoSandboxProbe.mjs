import { DTI_BREVO_REPLY_TO, DTI_BREVO_SENDER } from './dtiBrevoIdentity.mjs'

const BREVO_SEND_EMAIL_URL = 'https://api.brevo.com/v3/smtp/email'
const BREVO_OAUTH_TOKEN_URL = 'https://api.brevo.com/realms/partner/oauth/token'
const BREVO_REQUIRED_SCOPE = 'transactional.email:write'
const SANDBOX_HEADER = 'X-Sib-Sandbox'
const SANDBOX_VALUE = 'drop'
const QA_RECIPIENT = 'dti-sandbox@example.invalid'

/**
 * Makes a format-only request through the dedicated, scoped M2M credential.
 * The sandbox header and recipient are fixed; this module has no Supabase,
 * outbox, or worker dependency. The access token stays in memory only.
 */
export async function probeBrevoSandbox({ clientId, clientSecret, fetchImpl = fetch }) {
  if (typeof clientId !== 'string' || clientId.trim().length === 0) {
    throw new TypeError('Brevo M2M client ID is required')
  }
  if (typeof clientSecret !== 'string' || clientSecret.trim().length === 0) {
    throw new TypeError('Brevo M2M client secret is required')
  }

  const tokenBody = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: clientId,
    client_secret: clientSecret,
    scope: BREVO_REQUIRED_SCOPE,
  })
  const tokenResponse = await fetchImpl(BREVO_OAUTH_TOKEN_URL, {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/x-www-form-urlencoded',
    },
    body: tokenBody.toString(),
    signal: AbortSignal.timeout(8_000),
  })

  if (!tokenResponse.ok) {
    throw new Error('Brevo M2M authentication failed')
  }

  let token
  try {
    token = await tokenResponse.json()
  } catch {
    throw new Error('Brevo M2M authentication returned an invalid response')
  }

  if (
    typeof token?.access_token !== 'string'
    || token.access_token.length === 0
    || typeof token?.token_type !== 'string'
    || token.token_type.toLowerCase() !== 'bearer'
    || token.scope !== BREVO_REQUIRED_SCOPE
  ) {
    throw new Error('Brevo M2M authentication returned an unexpected scope or token')
  }

  const response = await fetchImpl(BREVO_SEND_EMAIL_URL, {
    method: 'POST',
    headers: {
      accept: 'application/json',
      authorization: 'Bearer ' + token.access_token,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      sender: DTI_BREVO_SENDER,
      replyTo: DTI_BREVO_REPLY_TO,
      to: [{ email: QA_RECIPIENT }],
      subject: 'Ridaos DTI QA sandbox probe',
      textContent: 'Sandbox format validation only. No email delivery is requested.',
      htmlContent: '<p>Sandbox format validation only. No email delivery is requested.</p>',
      headers: { [SANDBOX_HEADER]: SANDBOX_VALUE },
    }),
    signal: AbortSignal.timeout(8_000),
  })

  // Never surface OAuth data, Brevo response bodies, or message identifiers.
  return { ok: response.status === 201, status: response.status }
}

export const BREVO_SANDBOX_PROBE_RECIPIENT = QA_RECIPIENT
export const BREVO_SANDBOX_PROBE_SCOPE = BREVO_REQUIRED_SCOPE
