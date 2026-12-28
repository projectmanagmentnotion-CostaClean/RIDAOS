const productAssetCopy = Object.freeze({
  available: Object.freeze({ title: 'Recurso de producto disponible', detail: 'Vista del producto incluida en esta versión.' }),
  mock: Object.freeze({ title: 'Ilustración conceptual', detail: 'No es una fotografía ni una muestra fabricada.' }),
  required: Object.freeze({ title: 'Recurso visual pendiente', detail: 'El archivo requerido aún no está disponible en esta versión.' }),
  pending: Object.freeze({ title: 'Vista previa pendiente', detail: 'La imagen de referencia aún no está disponible.' }),
})

export function shouldLoadProductAsset(status) {
  return status === 'available' || status === 'mock'
}

export function getProductAssetPresentation(status) {
  return Object.hasOwn(productAssetCopy, status) ? productAssetCopy[status] : productAssetCopy.pending
}
