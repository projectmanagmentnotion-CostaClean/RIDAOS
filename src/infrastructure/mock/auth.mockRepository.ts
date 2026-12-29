import type { AuthRepository } from '../../domain/auth/auth.repository'
import type { AuthSession } from '../../domain/auth/auth.types'

const guestSession: AuthSession = {
  status: 'anonymous',
  user: null,
}

export const mockAuthRepository: AuthRepository = {
  async getSession() {
    return guestSession
  },
  async getAccessToken() {
    return null
  },
  async getCurrentRole() {
    return 'guest'
  },
  async signInWithPassword() {
    throw new Error('Authentication is disabled while authMode is set to "none".')
  },
  async requestEmailCode() {
    throw new Error('Passwordless authentication is disabled in this environment.')
  },
  async verifyEmailCode() {
    throw new Error('Passwordless authentication is disabled in this environment.')
  },
  async signInWithGoogle() {
    throw new Error('Google authentication is disabled in this environment.')
  },
  async requestPasswordRecovery() {
    throw new Error('Password recovery is disabled in this environment.')
  },
  async updatePassword() {
    throw new Error('Password updates are disabled in this environment.')
  },
  async signOut() {
    return
  },
  onSessionChange() {
    return () => undefined
  },
}
