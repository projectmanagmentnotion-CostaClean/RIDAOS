export function createCommerceDtiRepeatHref(meters: number): string
export function readCommerceDtiRepeatMeters(hash: string): number | null
export function createCommerceStickerRepeatHref(configuration: Record<string, unknown>): string
export function readCommerceStickerRepeatConfiguration(hash: string): { quantity: string; shape: 'circle' | 'square' | 'custom'; widthCm: string; heightCm: string; finish: 'matte' | 'gloss' } | null
