import type { AuthRepository } from '../../domain/auth/auth.repository'
import type { AppRole } from '../../domain/auth/roles'
import type { AuthSession, SignInInput } from '../../domain/auth/auth.types'
import { resolveWebQaAppRole } from './resolveWebQaAppRole.mjs'
import { shouldClearWebQaSession } from './webQaAuthErrors.mjs'
import { withWebQaSessionExpiry } from './webQaSessionExpiry.mjs'
import {
  clearWebQaSession,
  getWebQaStoredSession,
  saveWebQaSession,
  webQaAuthRequest,
  webQaRequest,
  type WebQaSession,
} from './webQaRestClient'

const anonymous: AuthSession = { status: 'anonymous', user: null }

function safeRole(session: WebQaSession): AppRole {
  return resolveWebQaAppRole(session.user.app_metadata)
}

async function currentSession(): Promise<WebQaSession | null> {
  const stored = getWebQaStoredSession()
  if (!stored) return null
  if (stored.expires_at <= Math.floor(Date.now() / 1000) + 60) {
    try {
      const refreshed = await webQaAuthRequest<Omit<WebQaSession, 'expires_at'>>('/auth/v1/token?grant_type=refresh_token', {
        method: 'POST',
        body: JSON.stringify({ refresh_token: stored.refresh_token }),
      })
      const next = withWebQaSessionExpiry(refreshed) as WebQaSession
      if (!next?.access_token || !next.refresh_token || !next.user?.id) throw new Error('Supabase Web QA devolvió una sesión incompleta.')
      saveWebQaSession(next)
      return next
    } catch (error) {
      if (shouldClearWebQaSession(error)) clearWebQaSession()
      return null
    }
  }
  try {
    const user = await webQaRequest<WebQaSession['user']>('/auth/v1/user')
    const next = { ...stored, user }
    saveWebQaSession(next)
    return next
  } catch (error) {
    if (shouldClearWebQaSession(error)) clearWebQaSession()
    return null
  }
}

function toAuthSession(session: WebQaSession | null): AuthSession {
  if (!session) return anonymous
  const role = safeRole(session)
  return {
    status: 'authenticated',
    user: {
      id: session.user.id,
      email: session.user.email ?? '',
      role,
      ...(role === 'customer' ? { customerId: session.user.id } : {}),
    },
  }
}

export const supabaseAuthRepository: AuthRepository = {
  async getSession() {
    return toAuthSession(await currentSession())
  },
  async getCurrentRole() {
    const session = await currentSession()
    return session ? safeRole(session) : 'guest'
  },
  async signInWithPassword(input: SignInInput) {
    const response = await webQaAuthRequest<Omit<WebQaSession, 'expires_at'>>('/auth/v1/token?grant_type=password', {
      method: 'POST',
      body: JSON.stringify({ email: input.email.trim(), password: input.password }),
    })
    const session = withWebQaSessionExpiry(response) as WebQaSession
    if (!session?.access_token || !session.refresh_token || !session.user?.id) throw new Error('Supabase Web QA devolvió una sesión incompleta.')
    saveWebQaSession(session)
    return toAuthSession(session)
  },
  async signOut() {
    try {
      await webQaRequest<void>('/auth/v1/logout?scope=local', { method: 'POST' })
    } finally {
      clearWebQaSession()
    }
  },
}
