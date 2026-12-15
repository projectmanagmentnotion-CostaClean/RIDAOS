export function automotivePreviewEnabled() {
  return import.meta.env.VITE_PHASE11B_AUTOMOTIVE === '1' &&
    (window.location.hostname.endsWith('.vercel.app') || ['localhost', '127.0.0.1'].includes(window.location.hostname))
}

export function localOriginalsReviewEnabled() {
  return import.meta.env.VITE_PHASE11B_LOCAL_ORIGINALS === '1' &&
    ['localhost', '127.0.0.1'].includes(window.location.hostname)
}
