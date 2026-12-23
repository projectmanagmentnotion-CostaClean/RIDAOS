const sizeLabels = {
  '5x5': '5 × 5 cm',
  '10x10': '10 × 10 cm',
  '15x15': '15 × 15 cm',
  '20x20': '20 × 20 cm',
  '30x50': '30 × 50 cm',
  custom: 'Medida personalizada',
}

const shapeLabels = {
  square: 'Cuadrado',
  rectangular: 'Rectangular',
  circle: 'Circular',
  oval: 'Ovalado',
  custom: 'Forma personalizada',
  'full-cut': 'Corte completo',
  'kiss-cut': 'Medio corte / kiss cut',
}

const materialLabels = {
  white: 'Vinilo blanco',
  transparent: 'Material transparente',
  'outdoor-vinyl': 'Vinilo exterior',
  'adhesive-paper': 'Papel adhesivo',
  repositionable: 'Material reposicionable',
}

const finishLabels = {
  matte: 'Acabado mate',
  gloss: 'Acabado brillo',
  'premium-clear': 'Transparente premium',
  'outdoor-protect': 'Protección exterior',
}

const allowedShapes = new Set(Object.keys(shapeLabels))

export function resolveStickerPreviewModel(config = {}) {
  const shape = allowedShapes.has(config.shape) ? config.shape : 'custom'
  const material = materialLabels[config.material] ? config.material : 'white'
  const finish = finishLabels[config.finish] ? config.finish : 'matte'
  const size = sizeLabels[config.sizePreset] ? config.sizePreset : 'custom'

  return {
    shape,
    shapeLabel: shapeLabels[shape],
    material,
    materialLabel: materialLabels[material],
    finish,
    finishLabel: finishLabels[finish],
    size,
    sizeLabel: sizeLabels[size],
    isKissCut: shape === 'kiss-cut',
  }
}
