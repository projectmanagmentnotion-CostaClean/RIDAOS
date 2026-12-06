import {
  getCanonicalProductHref,
  getProductPageHref,
  getPublicCtaHref,
  getPublicHref,
  publicRoutes,
} from '../../lib/navigation'
import { normalizeHashRoute } from '../../lib/hashRouting'
import type { NavigationIconName } from './NavigationIcons'

export type NavigationAccent = 'green' | 'pink' | 'cyan' | 'neutral'

export type NavigationLinkItem = {
  label: string
  href: string
  description: string
  badge?: string
  accent: NavigationAccent
  icon?: NavigationIconName
  priority?: 'high' | 'medium' | 'low'
  matchHrefs?: string[]
  matchPrefixes?: string[]
}

function route(href: string) {
  return normalizeHashRoute(href)
}

export function getNavigationItemKey(item: NavigationLinkItem) {
  return `${item.href}::${item.label}`
}

export const primaryLinks: NavigationLinkItem[] = [
  {
    label: 'Catalogo',
    href: getPublicCtaHref('catalogo'),
    description: 'Escaparate visual de productos y familias.',
    accent: 'neutral',
    priority: 'high',
    matchHrefs: [
      publicRoutes.catalogo,
      publicRoutes.catalogoDti,
      publicRoutes.rotulacion,
      publicRoutes.textil,
      publicRoutes.catalogoPegatinas,
      publicRoutes.catalogoTarjetas,
      publicRoutes.catalogoFlyers,
      publicRoutes.catalogoVinilo,
      publicRoutes.productoPegatinas,
      publicRoutes.productoTarjetas,
      publicRoutes.productoFlyers,
      publicRoutes.productoVinilo,
      publicRoutes.productoTextil,
    ],
  },
  {
    label: 'DTI',
    href: getProductPageHref('dtf'),
    description: 'Produccion por metro para marcas, talleres y drops.',
    accent: 'green',
    priority: 'high',
    matchHrefs: [publicRoutes.dtf, publicRoutes.catalogoDti],
  },
  {
    label: 'Rotulacion',
    href: getPublicHref('rotulacion'),
    description: 'Furgonetas, presencia comercial y vinilo aplicado.',
    accent: 'pink',
    priority: 'high',
    matchHrefs: [publicRoutes.rotulacion, publicRoutes.productoRotulacion],
  },
  {
    label: 'Subir archivo',
    href: getPublicCtaHref('upload'),
    description: 'Carga, guia y revision tecnica.',
    accent: 'cyan',
    icon: 'upload',
    priority: 'high',
    matchHrefs: [publicRoutes.upload, publicRoutes.guia],
  },
]

export const productLinks: NavigationLinkItem[] = [
  {
    label: 'DTI por metro',
    href: getProductPageHref('dtf'),
    description: 'Produccion textil flexible con revision tecnica.',
    badge: 'Principal',
    accent: 'green',
    priority: 'high',
    matchHrefs: [publicRoutes.dtf, publicRoutes.catalogoDti],
  },
  {
    label: 'Pegatinas personalizadas',
    href: getProductPageHref('productoPegatinas'),
    description: 'Troquel, acabado y material con lectura clara.',
    accent: 'pink',
    priority: 'medium',
    matchHrefs: [publicRoutes.productoPegatinas, publicRoutes.catalogoPegatinas],
  },
  {
    label: 'Tarjetas de visita',
    href: getProductPageHref('productoTarjetas'),
    description: 'Acabados premium y presencia de marca.',
    accent: 'cyan',
    priority: 'medium',
    matchHrefs: [publicRoutes.productoTarjetas, publicRoutes.catalogoTarjetas],
  },
  {
    label: 'Flyers personalizados',
    href: getProductPageHref('productoFlyers'),
    description: 'Campanas, eventos y entrega directa.',
    accent: 'pink',
    priority: 'medium',
    matchHrefs: [publicRoutes.productoFlyers, publicRoutes.catalogoFlyers],
  },
  {
    label: 'Vinilo impreso',
    href: getProductPageHref('productoVinilo'),
    description: 'Escaparate, pared y gran formato.',
    accent: 'cyan',
    priority: 'medium',
    matchHrefs: [publicRoutes.productoVinilo, publicRoutes.catalogoVinilo],
  },
  {
    label: 'Textil personalizado',
    href: getProductPageHref('productoTextil'),
    description: 'Prenda, tecnica y zona de impresion.',
    accent: 'green',
    priority: 'medium',
    matchHrefs: [publicRoutes.productoTextil, publicRoutes.textil],
  },
]

export const serviceLinks: NavigationLinkItem[] = [
  {
    label: 'Rotulacion de furgonetas',
    href: getProductPageHref('productoRotulacion'),
    description: 'Presencia en calle con briefing guiado.',
    badge: 'Street',
    accent: 'green',
    priority: 'high',
    matchHrefs: [publicRoutes.productoRotulacion],
  },
  {
    label: 'Rotulacion comercial',
    href: publicRoutes.rotulacionComercial,
    description: 'Rotulación para espacios de negocio.',
    accent: 'pink',
    priority: 'high',
    matchHrefs: [publicRoutes.rotulacion],
  },
  {
    label: 'Wrapping de vehículos particulares',
    href: publicRoutes.wrapping,
    description: 'Consulta un cambio de acabado para tu vehículo.',
    accent: 'cyan',
    priority: 'medium',
  },
  {
    label: 'Protección PPF',
    href: publicRoutes.ppf,
    description: 'Revisa zonas y alcance con el equipo instalador.',
    accent: 'green',
    priority: 'medium',
  },
  {
    label: 'Rótulos luminosos',
    href: getPublicHref('neones'),
    description: 'Piezas luminosas con alcance a valorar.',
    accent: 'pink',
    priority: 'medium',
  },
  {
    label: 'Lonas y cartelería',
    href: publicRoutes.lonasCarteleria,
    description: 'Propuesta de gran formato según medidas y uso.',
    accent: 'cyan',
    priority: 'medium',
  },
  {
    label: 'Escaparates',
    href: publicRoutes.escaparates,
    description: 'Comunicación visual para superficies de cristal.',
    accent: 'pink',
    priority: 'medium',
  },
  {
    label: 'Diseño gráfico',
    href: publicRoutes.disenoGrafico,
    description: 'Brief creativo para una propuesta de diseño.',
    accent: 'neutral',
    priority: 'medium',
  },
  {
    label: 'Vinilo impreso',
    href: getProductPageHref('productoVinilo'),
    description: 'Paneles, paredes y piezas de gran impacto.',
    accent: 'cyan',
    priority: 'medium',
    matchHrefs: [publicRoutes.productoVinilo, publicRoutes.catalogoVinilo],
  },
  {
    label: 'Solicitar presupuesto',
    href: getProductPageHref('productoRotulacion'),
    description: 'Entrada rapida para proyectos guiados y flotas.',
    accent: 'neutral',
    priority: 'medium',
    matchHrefs: [publicRoutes.productoRotulacion],
  },
]

export const resourceLinks: NavigationLinkItem[] = [
  {
    label: 'Subir archivo',
    href: getPublicCtaHref('upload'),
    description: 'Carga tu diseno y activa la lectura tecnica.',
    accent: 'cyan',
    icon: 'upload',
    priority: 'high',
    matchHrefs: [publicRoutes.upload],
  },
  {
    label: 'Guia de archivos',
    href: getPublicCtaHref('guia'),
    description: 'Resolucion, sangrado y preparacion clara.',
    accent: 'cyan',
    priority: 'medium',
    matchHrefs: [publicRoutes.guia],
  },
  {
    label: 'Catalogo',
    href: getPublicCtaHref('catalogo'),
    description: 'Explora familias, categorias y rutas de compra.',
    accent: 'neutral',
    priority: 'medium',
    matchHrefs: [publicRoutes.catalogo],
  },
  {
    label: 'Revision tecnica',
    href: getPublicCtaHref('upload'),
    description: 'Comprobacion visual antes de producir.',
    accent: 'green',
    priority: 'medium',
    matchHrefs: [publicRoutes.upload, publicRoutes.guia],
  },
  {
    label: 'Mis pedidos',
    href: publicRoutes.misPedidos,
    description: 'Consulta el estado del pedido y del archivo asociado.',
    accent: 'green',
    priority: 'medium',
  },
  {
    label: 'Carrito DTI',
    href: publicRoutes.carrito,
    description: 'Revisa metros, archivo, entrega e importe estimado.',
    accent: 'green',
    priority: 'high',
  },
  {
    label: 'Checkout DTI',
    href: publicRoutes.checkout,
    description: 'Confirma tu solicitud cuando el carrito esté listo.',
    accent: 'cyan',
    priority: 'medium',
  },
  {
    label: 'Ayuda y preguntas frecuentes',
    href: publicRoutes.ayuda,
    description: 'Respuestas sobre DTI Innuro, archivos, plazos y pedidos.',
    accent: 'neutral',
    priority: 'medium',
  },
  {
    label: 'Soporte',
    href: publicRoutes.contacto,
    description: 'Contacta con Ridaos Print BCN para resolver una duda.',
    accent: 'cyan',
    priority: 'medium',
  },
]

export const featuredLinks: NavigationLinkItem[] = [
  {
    label: 'Configurar DTI',
    href: getProductPageHref('dtf'),
    description: 'Flujo directo con precio estimado y upload.',
    accent: 'green',
    priority: 'high',
    matchHrefs: [publicRoutes.dtf],
  },
  {
    label: 'Rotular furgoneta',
    href: getProductPageHref('productoRotulacion'),
    description: 'Entrada guiada para presencia comercial real.',
    accent: 'pink',
    priority: 'medium',
    matchHrefs: [publicRoutes.productoRotulacion],
  },
]

export const mobilePrimaryCards = [
  {
    label: 'DTI por metro',
    href: getProductPageHref('dtf'),
    description: 'Produccion textil flexible para marcas y talleres.',
    accent: 'green' as const,
  },
  {
    label: 'Rotulacion',
    href: getProductPageHref('productoRotulacion'),
    description: 'Furgonetas, vinilos y presencia visual en calle.',
    accent: 'pink' as const,
  },
  {
    label: 'Catalogo',
    href: getPublicCtaHref('catalogo'),
    description: 'Explora productos, acabados y formatos.',
    accent: 'neutral' as const,
  },
  {
    label: 'Subir archivo',
    href: getPublicCtaHref('upload'),
    description: 'Envia tu diseno para revision tecnica.',
    accent: 'cyan' as const,
  },
]

export const mobileProductLinks = productLinks.filter((item) => item.label !== 'DTI por metro')
export const mobileServiceLinks = serviceLinks

export const mobileResourceLinks = [
  {
    label: 'Guia de archivos',
    href: getPublicCtaHref('guia'),
    description: 'Resolucion, sangrado y preparacion clara.',
    accent: 'cyan' as const,
  },
  {
    label: 'Catalogo',
    href: getPublicCtaHref('catalogo'),
    description: 'Explora productos, acabados y formatos.',
    accent: 'neutral' as const,
  },
  {
    label: 'Revision tecnica',
    href: getPublicCtaHref('upload'),
    description: 'Envia tu diseno para comprobacion previa.',
    accent: 'green' as const,
  },
  {
    label: 'Mis pedidos',
    href: publicRoutes.misPedidos,
    description: 'Consulta el estado del pedido y del archivo asociado.',
    accent: 'green' as const,
  },
  {
    label: 'Carrito DTI',
    href: publicRoutes.carrito,
    description: 'Revisa metros, archivo y entrega.',
    accent: 'green' as const,
  },
  {
    label: 'Checkout DTI',
    href: publicRoutes.checkout,
    description: 'Confirma tu solicitud cuando esté lista.',
    accent: 'cyan' as const,
  },
  {
    label: 'Ayuda y preguntas frecuentes',
    href: publicRoutes.ayuda,
    description: 'DTI Innuro, archivos, plazos y pedidos.',
    accent: 'neutral' as const,
  },
  {
    label: 'Soporte',
    href: publicRoutes.contacto,
    description: 'Contacta con Ridaos Print BCN.',
    accent: 'cyan' as const,
  },
]

export const navigationMeta = {
  desktopTriggerLabel: 'Explorar',
  mobileTitle: 'Menu',
  mobileTriggerLabel: 'Menu',
  mobileAriaLabel: 'Abrir menu',
  mobileCloseAriaLabel: 'Cerrar menu',
  mobileDialogLabel: 'Menu principal',
  mobileTriggerIcon: 'menu' as const,
  mobileCloseIcon: 'close' as const,
  primaryCta: {
    label: 'Configurar DTI',
    href: getProductPageHref('dtf'),
    accent: 'green' as const,
  },
  featuredBlock: {
    eyebrow: 'DTI por metro',
    title: 'Produccion textil flexible para marcas, talleres y drops.',
    chips: ['Marcas', 'Talleres', 'Drops', 'Revision tecnica'],
    ctaLabel: 'Configurar DTI',
    ctaHref: getCanonicalProductHref('dtf'),
  },
} as const

export function isNavigationItemActive(currentHashRoute: string, item: NavigationLinkItem) {
  const current = route(currentHashRoute)
  const href = route(item.href)

  if (current === href) {
    return true
  }

  if (item.matchHrefs?.some((candidate) => route(candidate) === current)) {
    return true
  }

  if (item.matchPrefixes?.some((candidate) => current.startsWith(route(candidate)))) {
    return true
  }

  return false
}
