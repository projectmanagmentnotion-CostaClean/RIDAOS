const BREVO_SEND_EMAIL_URL = 'https://api.brevo.com/v3/smtp/email'
const SANDBOX_HEADER = 'X-Sib-Sandbox'
const SANDBOX_VALUE = 'drop'
const QA_RECIPIENT = 'dti-sandbox@example.invalid'
const SENDER = { email: 'pedidos@tx.ridaosprint.com', name: 'RIDAOS PRINT' }
const REPLY_TO = 'tiendaridaosprint@gmail.com'

/**
 * Sends a format-only request to Brevo sandbox. This module has no Supabase,
 * outbox, or worker dependency. The sandbox header is fixed and cannot be
 * disabled by callers.
 */
export async function probeBrevoSandbox({ apiKey, fetchImpl = fetch }) {
  if (typeof apiKey !== 'string' || apiKey.trim().length === 0) {
    throw new TypeError('Brevo API key is required')
  }

  const response = await fetchImpl(BREVO_SEND_EMAIL_URL, {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'api-key': apiKey,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      sender: SENDER,
      replyTo: { email: REPLY_TO },
      to: [{ email: QA_RECIPIENT }],
      subject: 'Ridaos DTI QA sandbox probe',
      textContent: 'Sandbox format validation only. No email delivery is requested.',
      htmlContent: '<p>Sandbox format validation only. No email delivery is requested.</p>',
      headers: { [SANDBOX_HEADER]: SANDBOX_VALUE },
    }),
    signal: AbortSignal.timeout(8_000),
  })

  // Do not surface Brevo's response body or its message identifier in logs.
  return { ok: response.status === 201, status: response.status }
}

export const BREVO_SANDBOX_PROBE_RECIPIENT = QA_RECIPIENT
