import type { AuthRepository } from '../../domain/auth/auth.repository'
import type { AppRole } from '../../domain/auth/roles'
import type { AuthSession, SignInInput } from '../../domain/auth/auth.types'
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
  const raw = session.user.app_metadata?.ridaos_web_roles
  const roles = Array.isArray(raw) ? raw.filter((role): role is string => typeof role === 'string') : []
  const roleMap = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw as Record<string, unknown> : {}
  const has = (role: string) => roles.includes(role) || roleMap[role] === true
  if (has('super_admin')) return 'super_admin'
  if (has('admin')) return 'admin'
  if (has('designer')) return 'designer'
  if (has('production')) return 'production'
  if (has('customer')) return 'customer'
  return 'guest'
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
      const next: WebQaSession = { ...refreshed, expires_at: Math.floor(Date.now() / 1000) + 3600 }
      saveWebQaSession(next)
      return next
    } catch {
      clearWebQaSession()
      return null
    }
  }
  try {
    const user = await webQaRequest<WebQaSession['user']>('/auth/v1/user')
    const next = { ...stored, user }
    saveWebQaSession(next)
    return next
  } catch {
    clearWebQaSession()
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
    const session: WebQaSession = {
      ...response,
      expires_at: Math.floor(Date.now() / 1000) + 3600,
    }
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
