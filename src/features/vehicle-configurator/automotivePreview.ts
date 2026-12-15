export function automotivePreviewEnabled() {
  return import.meta.env.VITE_PHASE11B_AUTOMOTIVE === '1' &&
    (window.location.hostname.endsWith('.vercel.app') || (import.meta.env.DEV && ['localhost', '127.0.0.1'].includes(window.location.hostname)))
}
