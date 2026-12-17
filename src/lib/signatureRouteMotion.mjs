const editorialRoutes = new Set([
  'home',
  'catalogo',
  'portafolio',
  'guia',
  'catalogoFlyers',
  'productTextil',
  'productPegatinas',
  'productTarjetas',
  'productFlyers',
  'productVinilo',
  'productRotulacion',
  'textil',
  'papeleria',
  'carteleria',
  'materiales',
  'accesorios',
  'rotulacion',
  'neones',
  'serviceWrapping',
  'servicePpf',
  'serviceCommercial',
  'serviceStorefronts',
  'serviceLargeFormat',
  'serviceGraphic',
])

/** Use the branded route transition only between editorial/commercial pages. */
export function shouldUseSignatureRouteMotion(fromRoute, toRoute, reducedMotion = false) {
  return !reducedMotion && fromRoute !== toRoute && editorialRoutes.has(fromRoute) && editorialRoutes.has(toRoute)
}
