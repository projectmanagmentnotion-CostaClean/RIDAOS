import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { isAllowedSupabaseRuntimeUrl, isPublicSupabaseKey } from './authRuntimeConfig.mjs'
import { supabaseRuntimeConfig } from './supabaseRuntimeConfig'

let cachedClient: SupabaseClient | null = null

export function getSupabaseClient(): SupabaseClient {
  const config = supabaseRuntimeConfig

  if (!config.url || !config.anonKey) throw new Error('Supabase Auth no está configurado en este entorno.')
  if (!isAllowedSupabaseRuntimeUrl(config.url)) throw new Error('Supabase Auth solo puede usar el proyecto QA aprobado o Supabase local.')
  if (!isPublicSupabaseKey(config.anonKey)) throw new Error('La clave pública de Supabase no es válida para el navegador.')
  if (!cachedClient) {
    cachedClient = createClient(config.url, config.anonKey, {
      auth: {
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
        persistSession: true,
      },
    })
  }
  return cachedClient
}

export function assertSupabaseFeature(methodName: string): never {
  getSupabaseClient()
  throw new Error(`Supabase repository method "${methodName}" is not implemented yet.`)
}
