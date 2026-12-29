import type { AuthSession, SignInInput } from './auth.types'
import type { AppRole } from './roles'

export interface AuthRepository {
  getSession(): Promise<AuthSession>
  getAccessToken(): Promise<string | null>
  getCurrentRole(): Promise<AppRole>
  signInWithPassword(input: SignInInput): Promise<AuthSession>
  requestEmailCode(input: { email: string }): Promise<void>
  verifyEmailCode(input: { email: string; code: string }): Promise<AuthSession>
  signInWithGoogle(): Promise<void>
  signOut(): Promise<void>
  onSessionChange(listener: (session: AuthSession) => void): () => void
}
