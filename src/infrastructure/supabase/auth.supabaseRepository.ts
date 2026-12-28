import type { AuthRepository } from '../../domain/auth/auth.repository'
import { toCustomerAuthSession } from './authSession.mjs'
import { getSupabaseClient } from './supabaseClient'

function requireAuthSuccess(error: { message?: string } | null) {
  if (!error) return
  throw new Error('No se pudo completar el acceso. Revisa tus datos e inténtalo de nuevo.')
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
  async signOut() {
    const { error } = await getSupabaseClient().auth.signOut({ scope: 'local' })
    requireAuthSuccess(error)
  },
  onSessionChange(listener) {
    const { data } = getSupabaseClient().auth.onAuthStateChange((_event, session) => {
      listener(toCustomerAuthSession(session?.user))
    })
    return () => data.subscription.unsubscribe()
  },
}
