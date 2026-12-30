export type CommerceOrderProgress =
  | { kind: 'active'; activeIndex: number; activeLabel: string; steps: readonly string[] }
  | { kind: 'cancelled'; label: string }
  | { kind: 'unknown'; label: string }

export function getCommerceOrderProgress(status: string): CommerceOrderProgress
