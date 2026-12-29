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
  requestPasswordRecovery(input: { email: string }): Promise<void>
  updatePassword(input: { password: string }): Promise<AuthSession>
  signOut(): Promise<void>
  onSessionChange(listener: (session: AuthSession, event?: string) => void): () => void
}
