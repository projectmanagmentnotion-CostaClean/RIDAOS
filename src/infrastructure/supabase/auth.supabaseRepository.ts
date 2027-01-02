import type { AuthRepository } from '../../domain/auth/auth.repository'
import { toCustomerAuthSession } from './authSession.mjs'
import { buildCustomerAuthRedirectUrl } from './authRuntimeConfig.mjs'
import { getSupabaseClient } from './supabaseClient'
import { supabaseRuntimeConfig } from './supabaseRuntimeConfig'

function requireAuthSuccess(error: { message?: string } | null) {
  if (!error) return
  throw new Error('No se pudo completar el acceso. Revisa tus datos e inténtalo de nuevo.')
}

function getCustomerAuthRedirectUrl() {
  return buildCustomerAuthRedirectUrl(
    window.location.origin,
    import.meta.env.VITE_RIDAOS_AUTH_METHODS_MODE ?? '',
    import.meta.env.VITE_RIDAOS_AUTH_MODE ?? '',
    supabaseRuntimeConfig.url,
    supabaseRuntimeConfig.anonKey,
  )
}

export const supabaseAuthRepository: AuthRepository = {
  async getSession() {
    const { data, error } = await getSupabaseClient().auth.getSession()
    requireAuthSuccess(error)
    return toCustomerAuthSession(data.session?.user)
  },
  async getAccessToken() {
    const { data, error } = await getSupabaseClient().auth.getSession()
    requireAuthSuccess(error)
    return data.session?.access_token ?? null
  },
  async getCurrentRole() {
    // Authenticated identity alone never grants staff or customer data permissions.
    return 'guest'
  },
  async signInWithPassword(input) {
    const email = input.email.trim().toLowerCase()
    if (!email || !input.password) throw new Error('Introduce correo y contraseña.')
    const { data, error } = await getSupabaseClient().auth.signInWithPassword({ email, password: input.password })
    requireAuthSuccess(error)
    return toCustomerAuthSession(data.user)
  },
  async requestEmailCode(input) {
    const email = input.email.trim().toLowerCase()
    if (!email) throw new Error('Introduce un correo electrónico válido.')
    const { error } = await getSupabaseClient().auth.signInWithOtp({
      email,
      options: { shouldCreateUser: false },
    })
    requireAuthSuccess(error)
  },
  async verifyEmailCode(input) {
    const email = input.email.trim().toLowerCase()
    const code = input.code.trim()
    if (!email || !/^\d{6}$/.test(code)) throw new Error('Introduce el código de seis cifras recibido por correo.')
    const { data, error } = await getSupabaseClient().auth.verifyOtp({ email, token: code, type: 'email' })
    requireAuthSuccess(error)
    return toCustomerAuthSession(data.user)
  },
  async signInWithGoogle() {
    const { error } = await getSupabaseClient().auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: getCustomerAuthRedirectUrl() },
    })
    requireAuthSuccess(error)
  },
  async requestPasswordRecovery(input) {
    const email = input.email.trim().toLowerCase()
    if (!email) throw new Error('Introduce un correo electrónico válido.')
    const { error } = await getSupabaseClient().auth.resetPasswordForEmail(email, {
      redirectTo: getCustomerAuthRedirectUrl(),
    })
    requireAuthSuccess(error)
  },
  async updatePassword(input) {
    if (!input.password || input.password.length < 8) throw new Error('La contraseña debe tener al menos ocho caracteres.')
    const { data, error } = await getSupabaseClient().auth.updateUser({ password: input.password })
    requireAuthSuccess(error)
    return toCustomerAuthSession(data.user)
  },
  async signOut() {
    const { error } = await getSupabaseClient().auth.signOut({ scope: 'local' })
    requireAuthSuccess(error)
  },
  onSessionChange(listener) {
    const { data } = getSupabaseClient().auth.onAuthStateChange((event, session) => {
      listener(toCustomerAuthSession(session?.user), event)
    })
    return () => data.subscription.unsubscribe()
  },
}
