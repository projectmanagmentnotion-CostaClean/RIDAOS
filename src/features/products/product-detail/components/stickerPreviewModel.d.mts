export type StickerPreviewModel = {
  shape: string
  shapeLabel: string
  material: string
  materialLabel: string
  finish: string
  finishLabel: string
  size: string
  sizeLabel: string
  isKissCut: boolean
}

export function resolveStickerPreviewModel(config?: Record<string, string | undefined>): StickerPreviewModel
