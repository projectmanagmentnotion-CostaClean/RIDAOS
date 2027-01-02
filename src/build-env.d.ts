declare const __RIDAOS_BUILD_HASH__: string
declare const __RIDAOS_VERCEL_ENV__: string
declare const __RIDAOS_GIT_BRANCH__: string

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_ANON_KEY?: string
  readonly VITE_WEB_QA_SUPABASE_URL?: string
  readonly VITE_WEB_QA_SUPABASE_ANON_KEY?: string
}
