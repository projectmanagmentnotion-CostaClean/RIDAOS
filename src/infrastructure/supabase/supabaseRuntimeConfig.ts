import { resolveSupabaseRuntimeConfig } from './authRuntimeConfig.mjs'

const isCommerceV2Preview = __RIDAOS_VERCEL_ENV__ === 'preview'
  && __RIDAOS_GIT_BRANCH__ === 'feat/ridaos-commerce-v2'

export const supabaseRuntimeConfig = resolveSupabaseRuntimeConfig({
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL,
  anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY,
  webQaSupabaseUrl: isCommerceV2Preview ? import.meta.env.VITE_WEB_QA_SUPABASE_URL : undefined,
  webQaAnonKey: isCommerceV2Preview ? import.meta.env.VITE_WEB_QA_SUPABASE_ANON_KEY : undefined,
  vercelEnvironment: __RIDAOS_VERCEL_ENV__,
  gitBranch: __RIDAOS_GIT_BRANCH__,
})
