export const DTI_AUTH_CALLBACK_PATH = '/auth/callback'

export function buildDtiAuthCallbackUrl(origin) {
  const url = new URL(DTI_AUTH_CALLBACK_PATH, origin)
  if (url.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(url.hostname)) {
    throw new Error('La autenticación DTI requiere HTTPS fuera de localhost.')
  }
  return url.toString()
}

export function parseDtiAuthCallback(hash) {
  if (!hash || !hash.startsWith('#')) return null
  const params = new URLSearchParams(hash.slice(1))
  const errorCode = params.get('error_code')
  const error = params.get('error')
  if (error || errorCode) return { kind: 'error', errorCode }

  const accessToken = params.get('access_token')
  const refreshToken = params.get('refresh_token')
  if (!accessToken && !refreshToken) return null
  if (!accessToken || !refreshToken) return { kind: 'invalid' }

  const type = params.get('type')
  const kind = type === 'invite' ? 'invite' : type === 'recovery' ? 'recovery' : 'session'
  const expiresAt = Number(params.get('expires_at'))
  const expiresIn = Number(params.get('expires_in'))

  return {
    kind,
    accessToken,
    refreshToken,
    expiresAt: Number.isFinite(expiresAt) && expiresAt > 0
      ? expiresAt * 1000
      : Date.now() + (Number.isFinite(expiresIn) && expiresIn > 0 ? expiresIn : 3600) * 1000,
  }
}

export function getSafeCallbackError(errorCode) {
  if (errorCode === 'otp_expired' || errorCode === 'access_denied') return 'El enlace ha caducado o ya se utilizó. Solicita uno nuevo.'
  if (errorCode === 'email_not_confirmed') return 'La invitación aún no se ha confirmado. Solicita un enlace nuevo si ha caducado.'
  return 'No se pudo validar el enlace. Solicita uno nuevo al responsable de la cuenta.'
}

export function getSafeRecoveryRequestError(status, errorCode = '') {
  if (errorCode === 'over_email_send_rate_limit') {
    return 'Supabase Auth QA alcanzó el límite horario de envío. No vuelvas a solicitar el correo ahora; espera a que se restablezca la cuota o configura SMTP personalizado.'
  }
  if (errorCode === 'email_address_not_authorized') {
    return 'El servicio de correo integrado de Supabase QA no permite este destinatario. Para enviar a esta cuenta, configura SMTP personalizado.'
  }
  if (errorCode === 'redirect_to_not_allowed') {
    return 'Supabase Auth QA rechazó la URL de retorno. Comprueba que /auth/callback esté en Redirect URLs.'
  }
  if (status === 429) return 'Supabase Auth QA está limitando temporalmente el envío de correos. Espera antes de volver a intentarlo.'
  if (status >= 500) return 'Supabase Auth QA no pudo procesar el envío. Revisa el servicio de correo de Auth.'
  return 'No se pudo solicitar el enlace. Inténtalo más tarde.'
}
