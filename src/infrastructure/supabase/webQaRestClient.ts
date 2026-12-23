const WEB_QA_SESSION_KEY = 'ridaos:web-qa-auth:v1'
const EXPECTED_WEB_QA_URL = 'https://hwkkuhsbizcqsakxahyk.supabase.co'
import { isSharedCmsHostAllowed } from '../../config/resolveCmsMode.mjs'

export type WebQaSession = {
  access_token: string
  refresh_token: string
  expires_at: number
  user: { id: string; email?: string; app_metadata?: Record<string, unknown> }
}

export class WebQaRestError extends Error {
  readonly status: number

  constructor(status: number) {
    super(status === 401 || status === 403
      ? 'Supabase Web QA no autorizó la acción. Inicia sesión con una cuenta habilitada y revisa sus permisos.'
      : `Supabase Web QA respondió con un error (${status}).`)
    this.status = status
    this.name = 'WebQaRestError'
  }
}

type WebQaEnvironment = {
  url?: string
  anonKey?: string
}

function getEnvironment(): WebQaEnvironment {
  const env = import.meta.env as ImportMetaEnv & {
    VITE_WEB_QA_SUPABASE_URL?: string
    VITE_WEB_QA_SUPABASE_ANON_KEY?: string
  }

  return {
    url: env.VITE_WEB_QA_SUPABASE_URL?.replace(/\/$/, ''),
    anonKey: env.VITE_WEB_QA_SUPABASE_ANON_KEY,
  }
}

export function isWebQaConfigured() {
  const { url, anonKey } = getEnvironment()
  return Boolean(isSharedCmsHostAllowed(currentHostname()) && url === EXPECTED_WEB_QA_URL && anonKey)
}

function currentHostname() {
  return typeof window === 'undefined' ? undefined : window.location.hostname
}

export function getWebQaAccessToken(): string | null {
  const session = getWebQaStoredSession()
  if (!session || session.expires_at <= Math.floor(Date.now() / 1000) + 30) return null
  return session.access_token
}

export function getWebQaStoredSession(): WebQaSession | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.sessionStorage.getItem(WEB_QA_SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<WebQaSession>
    if (typeof parsed.access_token !== 'string' || typeof parsed.refresh_token !== 'string' || typeof parsed.expires_at !== 'number') return null
    if (!parsed.user || typeof parsed.user.id !== 'string') return null
    return parsed as WebQaSession
  } catch {
    return null
  }
}

export function saveWebQaSession(session: unknown) {
  if (typeof window === 'undefined') throw new Error('La sesión de QA solo se puede guardar en el navegador.')
  window.sessionStorage.setItem(WEB_QA_SESSION_KEY, JSON.stringify(session))
}

export async function webQaAuthRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { url, anonKey } = getEnvironment()
  if (!isSharedCmsHostAllowed(currentHostname()) || url !== EXPECTED_WEB_QA_URL || !anonKey) throw new Error('La configuración de Supabase Web QA no está disponible en este host de Preview.')
  const headers = new Headers(init.headers)
  headers.set('apikey', anonKey)
  headers.set('authorization', `Bearer ${anonKey}`)
  if (init.body && !headers.has('content-type')) headers.set('content-type', 'application/json')
  let response: Response
  try {
    response = await fetch(`${url}${path}`, { ...init, headers })
  } catch {
    throw new Error('No se pudo conectar con Supabase Web QA. Comprueba la red y vuelve a intentarlo.')
  }
  if (!response.ok) throw new Error('Supabase Web QA no pudo completar la autenticación. Comprueba los datos y la configuración de acceso.')
  return await response.json() as T
}

export function clearWebQaSession() {
  if (typeof window !== 'undefined') window.sessionStorage.removeItem(WEB_QA_SESSION_KEY)
}

export async function webQaRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { url, anonKey } = getEnvironment()
  if (!isSharedCmsHostAllowed(currentHostname()) || url !== EXPECTED_WEB_QA_URL || !anonKey) {
    throw new Error('La configuración de Supabase Web QA no está disponible en este host de Preview.')
  }

  const accessToken = getWebQaAccessToken()
  const headers = new Headers(init.headers)
  headers.set('apikey', anonKey)
  headers.set('authorization', `Bearer ${accessToken ?? anonKey}`)
  if (init.body && !headers.has('content-type')) headers.set('content-type', 'application/json')

  let response: Response
  try {
    response = await fetch(`${url}${path}`, { ...init, headers })
  } catch {
    throw new Error('No se pudo conectar con Supabase Web QA. Comprueba la red y vuelve a intentarlo.')
  }
  if (!response.ok) {
    throw new WebQaRestError(response.status)
  }
  if (response.status === 204) return undefined as T
  return await response.json() as T
}
