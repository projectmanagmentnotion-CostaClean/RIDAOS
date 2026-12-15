/** Responsive versions of the generic Phase 11B pilot images only. */
export function responsivePilot(src: string) {
  if (!/^\/assets\/editorial\/pilot-concepts\/(?:dti|signage|stickers|textile|van-compact|van-large|van-master|wrapping)-concept-r01\.webp$/.test(src)
    && src !== '/assets/editorial/pilot-concepts/wrapping-colour-study-r01.webp') return undefined
  const stem = src.slice(0, -5)
  return `${stem}-480.webp 480w, ${stem}-768.webp 768w, ${src} 1600w`
}
