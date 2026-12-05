import { probeBrevoSandbox } from '../supabase/functions/_shared/dtiBrevoSandboxProbe.mjs'

const confirmation = process.env.DTI_BREVO_SANDBOX_ACK
const apiKey = process.env.BREVO_API_KEY

if (confirmation !== 'I_UNDERSTAND_NO_EMAIL') {
  console.error('Blocked: set DTI_BREVO_SANDBOX_ACK=I_UNDERSTAND_NO_EMAIL to run the non-delivery sandbox probe.')
  process.exitCode = 2
} else if (!apiKey) {
  console.error('Blocked: BREVO_API_KEY is not configured in the local process environment.')
  process.exitCode = 2
} else {
  try {
    const result = await probeBrevoSandbox({ apiKey })
    console.log(result.ok ? 'Brevo sandbox accepted the format-only request; no email was delivered.' : `Brevo sandbox rejected the request (HTTP ${result.status}); no response body was logged.`)
    if (!result.ok) process.exitCode = 1
  } catch {
    console.error('Brevo sandbox request failed; outcome details were not logged.')
    process.exitCode = 1
  }
}
