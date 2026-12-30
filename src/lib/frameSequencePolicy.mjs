export function capFrameSequencePixelRatio(devicePixelRatio, isMobile) {
  const ratio = Number.isFinite(devicePixelRatio) && devicePixelRatio > 0 ? devicePixelRatio : 1
  return Math.min(ratio, isMobile ? 1.35 : 2)
}

