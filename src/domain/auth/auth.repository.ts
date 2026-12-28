import type { AuthSession, SignInInput } from './auth.types'
import type { AppRole } from './roles'

export interface AuthRepository {
  getSession(): Promise<AuthSession>
  getAccessToken(): Promise<string | null>
  getCurrentRole(): Promise<AppRole>
  signInWithPassword(input: SignInInput): Promise<AuthSession>
  signOut(): Promise<void>
  onSessionChange(listener: (session: AuthSession) => void): () => void
}
