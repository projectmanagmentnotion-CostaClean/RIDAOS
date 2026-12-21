import { getSeoForRoute } from '../catalog/content/contentSelectors'
import { catalogEntries } from '../catalog/registry/catalogRegistry'
import { localSeoContent, siteUrl } from '../content/localSeoContent'
import { publicRoutes } from './navigation'
import { getSeoSiteOrigin } from './seoSiteOrigin.mjs'
import { resolveRouteSeoMeta, type RouteSeoDraft } from '../content/routeSeoContent'

type StaticSeoEntry = {
  title: string
  description: string
  ogType: 'website'
  ogImage?: string
  allowIndex?: boolean
  breadcrumb?: Array<{ name: string; path: string }>
}

type OpenGraphData = {
  title: string
  description: string
  type: 'website'
  url: string
  image: string
}

type JsonLdRecord = Record<string, unknown>

const routePathMap = new Map<string, string>(
  Object.values(publicRoutes).map((route) => [route, route === '#/' ? '/' : route.replace(/^#/, '')]),
)
const brandOgImage = '/assets/brand/ridaos-mark-square-512.png'

for (const entry of catalogEntries) {
  routePathMap.set(entry.route.split('?')[0], entry.route.split('?')[0].replace(/^#/, ''))
}

const staticRouteSEO: Record<string, StaticSeoEntry> = {
  '#/': {
    title: 'RidaosPrint | DTI, rotulacion e impresion personalizada',
    description:
      'DTI por metro, rotulacion de vehiculos, vinilos, escaparates e impresion personalizada con enfoque comercial y cobertura local.',
    ogType: 'website',
    ogImage: brandOgImage,
    allowIndex: true,
    breadcrumb: [{ name: 'Home', path: '/' }],
  },
  '#/catalogo': {
    title: 'Catalogo | RidaosPrint',
    description:
      'Catalogo modular con DTI, rotulacion, materiales, textil, papeleria y servicios preparados para compra o propuesta personalizada.',
    ogType: 'website',
    ogImage: brandOgImage,
    allowIndex: true,
    breadcrumb: [
      { name: 'Home', path: '/' },
      { name: 'Catalogo', path: '/catalogo' },
    ],
  },
  '#/catalogo/dti': {
    title: 'Categoria DTI por metro | RidaosPrint',
    description: 'Categoria DTI con beneficios, usos y acceso directo al configurador de DTI por metro.',
    ogType: 'website',
    ogImage: brandOgImage,
    allowIndex: true,
    breadcrumb: [
      { name: 'Home', path: '/' },
      { name: 'Catalogo', path: '/catalogo' },
      { name: 'DTI', path: '/catalogo/dti' },
    ],
  },
  '#/catalogo/rotulacion': {
    title: 'Rotulacion de furgonetas y vehiculos | RidaosPrint',
    description:
      'Rotulación para vehículos y furgonetas. Zona, disponibilidad y condiciones sujetas a confirmación por proyecto.',
    ogType: 'website',
    ogImage: brandOgImage,
    allowIndex: true,
    breadcrumb: [
      { name: 'Home', path: '/' },
      { name: 'Catalogo', path: '/catalogo' },
      { name: 'Rotulacion', path: '/catalogo/rotulacion' },
    ],
  },
  '#/catalogo/textil': {
    title: 'Textil personalizado | RidaosPrint',
    description: 'Categoria textil para camisetas, sudaderas, uniformes y prendas de marca.',
    ogType: 'website',
    ogImage: brandOgImage,
    allowIndex: true,
    breadcrumb: [
      { name: 'Home', path: '/' },
      { name: 'Catalogo', path: '/catalogo' },
      { name: 'Textil', path: '/catalogo/textil' },
    ],
  },
  '#/catalogo/pegatinas': {
    title: 'Pegatinas personalizadas | RidaosPrint',
    description: 'Categoria de pegatinas personalizadas para branding, packaging y exterior.',
    ogType: 'website',
    ogImage: brandOgImage,
    allowIndex: true,
    breadcrumb: [
      { name: 'Home', path: '/' },
      { name: 'Catalogo', path: '/catalogo' },
      { name: 'Pegatinas', path: '/catalogo/pegatinas' },
    ],
  },
  '#/catalogo/tarjetas': {
    title: 'Tarjetas de visita premium | RidaosPrint',
    description: 'Categoria de tarjetas de visita con papel, gramaje y acabados premium.',
    ogType: 'website',
    ogImage: brandOgImage,
    allowIndex: true,
    breadcrumb: [
      { name: 'Home', path: '/' },
      { name: 'Catalogo', path: '/catalogo' },
      { name: 'Tarjetas', path: '/catalogo/tarjetas' },
    ],
  },
  '#/catalogo/flyers': {
    title: 'Flyers personalizados | RidaosPrint',
    description: 'Categoria de flyers y folletos con formatos y papeles listos para configurar.',
    ogType: 'website',
    ogImage: brandOgImage,
    allowIndex: true,
    breadcrumb: [
      { name: 'Home', path: '/' },
      { name: 'Catalogo', path: '/catalogo' },
      { name: 'Flyers', path: '/catalogo/flyers' },
    ],
  },
  '#/catalogo/vinilo-impreso': {
    title: 'Vinilo impreso | RidaosPrint',
    description: 'Categoria de vinilo impreso para retail, escaparate, pared y branding fisico.',
    ogType: 'website',
    ogImage: brandOgImage,
    allowIndex: true,
    breadcrumb: [
      { name: 'Home', path: '/' },
      { name: 'Catalogo', path: '/catalogo' },
      { name: 'Vinilo impreso', path: '/catalogo/vinilo-impreso' },
    ],
  },
  '#/guia': {
    title: 'Guia de archivos | RidaosPrint',
    description: 'Formatos, comprobaciones y checklist practico para preparar archivos antes de fabricar.',
    ogType: 'website',
    ogImage: brandOgImage,
    allowIndex: true,
    breadcrumb: [
      { name: 'Home', path: '/' },
      { name: 'Guia de archivos', path: '/guia' },
    ],
  },
  '#/servicios/diseno-grafico': {
    title: 'Diseño gráfico para producción | RidaosPrint',
    description: 'Diseño gráfico y preparación de artes para impresión, rotulación y materiales de marca. Define el objetivo, los materiales y dónde se aplicarán para preparar una propuesta.',
    ogType: 'website',
    ogImage: brandOgImage,
    allowIndex: true,
    breadcrumb: [
      { name: 'Home', path: '/' },
      { name: 'Diseño gráfico', path: '/servicios/diseno-grafico' },
    ],
  },
  '#/portafolio': {
    title: 'Diseño gráfico para producción | RidaosPrint',
    description: 'Diseño gráfico y preparación de artes para impresión, rotulación y materiales de marca. Define el objetivo, los materiales y dónde se aplicarán para preparar una propuesta.',
    ogType: 'website',
    ogImage: brandOgImage,
    allowIndex: false,
    breadcrumb: [
      { name: 'Home', path: '/' },
      { name: 'Diseño gráfico', path: '/servicios/diseno-grafico' },
    ],
  },
  '#/contacto': {
    title: 'Contacto | RidaosPrint',
    description:
      'Atención y recogida con cita previa en Carrer d’Aragó 423, Barcelona. Horario 09:30–18:30. Contacta por teléfono, correo o WhatsApp.',
    ogType: 'website',
    ogImage: brandOgImage,
    allowIndex: true,
    breadcrumb: [
      { name: 'Home', path: '/' },
      { name: 'Contacto', path: '/contacto' },
    ],
  },
  '#/legal': {
    title: 'Legal y condiciones comerciales | RidaosPrint',
    description: 'Condiciones comerciales, comprobacion tecnica y base legal visible para compra o propuesta.',
    ogType: 'website',
    ogImage: brandOgImage,
    allowIndex: true,
    breadcrumb: [
      { name: 'Home', path: '/' },
      { name: 'Legal', path: '/legal' },
    ],
  },
  '#/servicios/rotulacion': {
    title: 'Rotulación de vehículos y furgonetas | RidaosPrint',
    description:
      'Rotulación de vehículos con zona de trabajo, disponibilidad y condiciones sujetas a confirmación.',
    ogType: 'website',
    ogImage: brandOgImage,
    allowIndex: true,
    breadcrumb: [...localSeoContent.rotulacion.breadcrumbs],
  },
  '#/upload': {
    title: 'Subida y guia de archivos | RidaosPrint',
    description: 'Prepara el archivo, revisa formatos aceptados y sube el arte con una guia clara antes de fabricar.',
    ogType: 'website',
    ogImage: brandOgImage,
    allowIndex: true,
    breadcrumb: [
      { name: 'Home', path: '/' },
      { name: 'Subida de archivos', path: '/upload' },
    ],
  },
  '#/servicios/wrapping': { title: 'Wrapping de vehículos | RidaosPrint', description: 'Explora opciones de wrapping para vehículos y prepara una solicitud de presupuesto con el alcance del proyecto.', ogType: 'website', ogImage: brandOgImage, allowIndex: true },
  '#/servicios/ppf': { title: 'Protección PPF para vehículos | RidaosPrint', description: 'Conoce la protección PPF y define las zonas del vehículo para solicitar una propuesta.', ogType: 'website', ogImage: brandOgImage, allowIndex: true },
  '#/servicios/rotulacion-comercial': { title: 'Rotulación comercial | RidaosPrint', description: 'Rotulación para negocios y espacios comerciales. Describe tu superficie y objetivo para preparar una propuesta.', ogType: 'website', ogImage: brandOgImage, allowIndex: true },
  '#/servicios/neones': { title: 'Rótulos luminosos | RidaosPrint', description: 'Explora soluciones de rótulos luminosos y comparte los requisitos de tu espacio para una propuesta.', ogType: 'website', ogImage: brandOgImage, allowIndex: true },
  '#/servicios/lonas-carteleria': { title: 'Lonas y cartelería | RidaosPrint', description: 'Opciones de lonas y cartelería para comunicación visual. Solicita una propuesta según formato y uso.', ogType: 'website', ogImage: brandOgImage, allowIndex: true },
  '#/servicios/escaparates': { title: 'Vinilos para escaparates | RidaosPrint', description: 'Prepara una propuesta para vinilos y comunicación gráfica en escaparates.', ogType: 'website', ogImage: brandOgImage, allowIndex: true },
  '#/ayuda': { title: 'Ayuda y preguntas frecuentes | RidaosPrint', description: 'Respuestas sobre pedidos, archivos, recogida y servicios disponibles en RidaosPrint.', ogType: 'website', ogImage: brandOgImage, allowIndex: true },
  '#/presupuesto': { title: 'Borrador de presupuesto | RidaosPrint', description: 'Prepara y revisa localmente un borrador de solicitud de presupuesto.', ogType: 'website', ogImage: brandOgImage, allowIndex: false },
  '#/carrito': { title: 'Carrito | RidaosPrint', description: 'Revisa los productos incluidos antes de continuar.', ogType: 'website', ogImage: brandOgImage, allowIndex: false },
  '#/checkout': { title: 'Checkout | RidaosPrint', description: 'Revisa los datos y condiciones del pedido.', ogType: 'website', ogImage: brandOgImage, allowIndex: false },
  '#/mi-cuenta': { title: 'Mi cuenta | RidaosPrint', description: 'Área privada de cliente.', ogType: 'website', ogImage: brandOgImage, allowIndex: false },
  '#/mi-cuenta/pedidos': { title: 'Mis pedidos | RidaosPrint', description: 'Pedidos asociados a la cuenta.', ogType: 'website', ogImage: brandOgImage, allowIndex: false },
  '#/mi-cuenta/pedidos/demo': { title: 'Estado del pedido | RidaosPrint', description: 'Estado actual de un pedido.', ogType: 'website', ogImage: brandOgImage, allowIndex: false },
  '#/mi-cuenta/archivos': { title: 'Archivos de pedidos | RidaosPrint', description: 'Archivos asociados a pedidos de la cuenta.', ogType: 'website', ogImage: brandOgImage, allowIndex: false },
}

const defaultSEO: StaticSeoEntry = {
  title: 'RidaosPrint',
  description: 'Impresion profesional con catalogo modular, configuracion y flujos preparados para crecer.',
  ogType: 'website',
  ogImage: brandOgImage,
  allowIndex: true,
  breadcrumb: [{ name: 'Home', path: '/' }],
}

const noIndexPrefixes = ['#/admin', '#/mi-cuenta', '#/checkout', '#/carrito', '#/presupuesto', '#/cursor-test', '#/motion-test']

function ensureElement<T extends HTMLElement>(selector: string, createTag: () => T) {
  const existing = document.head.querySelector<T>(selector)

  if (existing) {
    return existing
  }

  const element = createTag()
  document.head.appendChild(element)
  return element
}

function normalizeHash(hash: string) {
  if (!hash || hash === '#') {
    return '#/'
  }

  return hash
}

function getPathOnlyHash(hash: string) {
  return normalizeHash(hash).split('?')[0]
}

function getCanonicalPath(hash: string) {
  const pathOnly = getPathOnlyHash(hash)
  return routePathMap.get(pathOnly) ?? (pathOnly === '#/' ? '/' : pathOnly.replace(/^#/, ''))
}

function getCurrentSiteOrigin() {
  const hostname = typeof window === 'undefined' ? '' : window.location.hostname
  return getSeoSiteOrigin(hostname, siteUrl)
}

function buildAbsoluteUrl(hash: string) {
  return `${getCurrentSiteOrigin()}${getCanonicalPath(hash)}`
}

function shouldIndexRoute(hash: string) {
  const normalized = normalizeHash(hash)
  return !noIndexPrefixes.some((prefix) => normalized.startsWith(prefix))
}

export function buildPageTitle(title?: string) {
  return title || defaultSEO.title
}

export function buildMetaDescription(description?: string) {
  return description || defaultSEO.description
}

export function buildOpenGraphData(data: {
  title?: string
  description?: string
  url: string
  image?: string
}): OpenGraphData {
  return {
    title: buildPageTitle(data.title),
    description: buildMetaDescription(data.description),
    type: 'website',
    url: data.url,
    image: `${getCurrentSiteOrigin()}${data.image ?? brandOgImage}`,
  }
}

function buildOrganizationSchema(): JsonLdRecord {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: localSeoContent.organization.name,
    legalName: localSeoContent.organization.legalName,
    url: getCurrentSiteOrigin(),
    logo: `${getCurrentSiteOrigin()}/assets/brand/ridaos-mark-square-512.png`,
    image: `${getCurrentSiteOrigin()}/assets/brand/ridaos-mark-square-512.png`,
    description: localSeoContent.organization.description,
  }
}

function buildBreadcrumbSchema(items: Array<{ name: string; path: string }>): JsonLdRecord {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${getCurrentSiteOrigin()}${item.path}`,
    })),
  }
}

function buildFaqSchema(
  items: Array<{ question: string; answer: string }>,
): JsonLdRecord | null {
  if (!items.length) {
    return null
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  }
}

export function buildJsonLdProductStub(entryId: string): JsonLdRecord | null {
  const entry = catalogEntries.find((item) => item.id === entryId)
  const content = getSeoForRoute(entry?.route ?? '')

  if (!entry || entry.kind !== 'product') {
    return null
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: entry.name,
    description: content?.metaDescription ?? entry.description,
    category: entry.category,
    sku: entry.id,
    url: buildAbsoluteUrl(entry.route),
    image: content?.ogImage ? `${getCurrentSiteOrigin()}${content.ogImage}` : undefined,
    offers: entry.id === 'dtf-metro' ? {
      '@type': 'Offer',
      priceCurrency: 'EUR',
      price: entry.basePrice ?? undefined,
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        priceCurrency: 'EUR',
        price: entry.basePrice ?? undefined,
        unitText: entry.unitLabel ?? 'metro',
        valueAddedTaxIncluded: true,
      },
      url: buildAbsoluteUrl(entry.route),
    } : undefined,
  }
}

export function buildJsonLdServiceStub(entryId: string): JsonLdRecord | null {
  const entry = catalogEntries.find((item) => item.id === entryId)
  const content = getSeoForRoute(entry?.route ?? '')

  if (!entry || entry.kind !== 'service') {
    return null
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: entry.name,
    description: content?.metaDescription ?? entry.description,
    serviceType: entry.category,
    url: buildAbsoluteUrl(entry.route),
    image: content?.ogImage ? `${getCurrentSiteOrigin()}${content.ogImage}` : undefined,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'EUR',
      url: buildAbsoluteUrl(entry.route),
    },
  }
}

function buildReviewSchemaPlaceholder(): JsonLdRecord[] {
  return []
}

export function applySEO(routeHash: string, routeSeoDraft: RouteSeoDraft = {}) {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return
  }

  const normalizedHash = normalizeHash(routeHash)
  const pathOnly = getPathOnlyHash(normalizedHash)
  const staticSeo = staticRouteSEO[pathOnly] ?? defaultSEO
  const contentSeo = getSeoForRoute(normalizedHash)
  const canonicalUrl = buildAbsoluteUrl(normalizedHash)
  const resolvedRouteSeo = resolveRouteSeoMeta(normalizedHash, routeSeoDraft, {
    title: contentSeo?.seoTitle ?? staticSeo.title,
    description: contentSeo?.metaDescription ?? staticSeo.description,
  })
  const title = buildPageTitle(resolvedRouteSeo.title)
  const description = buildMetaDescription(resolvedRouteSeo.description)
  const ogData = buildOpenGraphData({
    title,
    description,
    url: canonicalUrl,
    image: contentSeo?.ogImage ?? staticSeo.ogImage,
  })

  document.title = title

  const descriptionMeta = ensureElement('meta[name="description"]', () => {
    const meta = document.createElement('meta')
    meta.setAttribute('name', 'description')
    return meta
  })
  descriptionMeta.setAttribute('content', description)

  const robotsMeta = ensureElement('meta[name="robots"]', () => {
    const meta = document.createElement('meta')
    meta.setAttribute('name', 'robots')
    return meta
  })
  robotsMeta.setAttribute('content', shouldIndexRoute(normalizedHash) && staticSeo.allowIndex !== false ? 'index,follow' : 'noindex,nofollow')

  const ogTitle = ensureElement('meta[property="og:title"]', () => {
    const meta = document.createElement('meta')
    meta.setAttribute('property', 'og:title')
    return meta
  })
  ogTitle.setAttribute('content', ogData.title)

  const ogDescription = ensureElement('meta[property="og:description"]', () => {
    const meta = document.createElement('meta')
    meta.setAttribute('property', 'og:description')
    return meta
  })
  ogDescription.setAttribute('content', ogData.description)

  const ogType = ensureElement('meta[property="og:type"]', () => {
    const meta = document.createElement('meta')
    meta.setAttribute('property', 'og:type')
    return meta
  })
  ogType.setAttribute('content', ogData.type)

  const ogUrl = ensureElement('meta[property="og:url"]', () => {
    const meta = document.createElement('meta')
    meta.setAttribute('property', 'og:url')
    return meta
  })
  ogUrl.setAttribute('content', ogData.url)

  const ogImage = ensureElement('meta[property="og:image"]', () => {
    const meta = document.createElement('meta')
    meta.setAttribute('property', 'og:image')
    return meta
  })
  ogImage.setAttribute('content', ogData.image)

  const twitterCard = ensureElement('meta[name="twitter:card"]', () => {
    const meta = document.createElement('meta')
    meta.setAttribute('name', 'twitter:card')
    return meta
  })
  twitterCard.setAttribute('content', 'summary_large_image')

  const twitterTitle = ensureElement('meta[name="twitter:title"]', () => {
    const meta = document.createElement('meta')
    meta.setAttribute('name', 'twitter:title')
    return meta
  })
  twitterTitle.setAttribute('content', ogData.title)

  const twitterDescription = ensureElement('meta[name="twitter:description"]', () => {
    const meta = document.createElement('meta')
    meta.setAttribute('name', 'twitter:description')
    return meta
  })
  twitterDescription.setAttribute('content', ogData.description)

  const twitterImage = ensureElement('meta[name="twitter:image"]', () => {
    const meta = document.createElement('meta')
    meta.setAttribute('name', 'twitter:image')
    return meta
  })
  twitterImage.setAttribute('content', ogData.image)

  const canonical = ensureElement('link[rel="canonical"]', () => {
    const link = document.createElement('link')
    link.setAttribute('rel', 'canonical')
    return link
  })
  canonical.setAttribute('href', canonicalUrl)

  const routeEntry = catalogEntries.find((entry) => entry.route === normalizedHash || entry.route.split('?')[0] === pathOnly)
  const schemas: JsonLdRecord[] = [buildOrganizationSchema()]

  if (staticSeo.breadcrumb?.length) {
    schemas.push(buildBreadcrumbSchema(staticSeo.breadcrumb))
  }

  if (routeEntry) {
    const routeSchema =
      routeEntry.kind === 'product'
        ? buildJsonLdProductStub(routeEntry.id)
        : buildJsonLdServiceStub(routeEntry.id)

    if (routeSchema) {
      schemas.push(routeSchema)
    }
  }

  const faqSchema = buildFaqSchema(contentSeo?.faq ?? [])
  if (faqSchema) {
    schemas.push(faqSchema)
  }

  schemas.push(...buildReviewSchemaPlaceholder())

  const jsonLdScript = ensureElement('script[data-ridaos-jsonld="true"]', () => {
    const script = document.createElement('script')
    script.setAttribute('type', 'application/ld+json')
    script.setAttribute('data-ridaos-jsonld', 'true')
    return script
  })
  jsonLdScript.textContent = JSON.stringify(schemas.filter(Boolean))
}
