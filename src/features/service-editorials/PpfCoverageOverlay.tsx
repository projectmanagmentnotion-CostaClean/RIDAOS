/** Illustrative panel boundaries on the 1752 × 897 PPF concept image. */
export function PpfCoverageOverlay({ selection }: { selection: string | null }) {
  return (
    <svg className="ppf-coverage-overlay" viewBox="0 0 1752 897" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <path className={selection === 'Zona frontal' ? 'is-selected' : ''} d="M8 362 C210 278 430 243 665 226 L925 195 L674 322 Q651 351 675 390 L603 505 L432 626 L8 654 Z" />
      <path className={selection === 'Zona lateral' ? 'is-selected' : ''} d="M687 395 L1465 193 L1544 223 L1603 289 L1617 631 L1460 897 L1080 897 Q1120 719 1258 563 Q1355 461 1450 477 L1498 327 L1000 413 L607 612 Z" />
    </svg>
  )
}
