import { DTF_PRICING_CONFIG } from '../../../config/pricing/dtfPricing'
import { printPricingConfig } from '../../../config/pricing/printPricing'
import { productPricingConfig } from '../../../config/pricing/productPricing'
import { wrappingPricingConfig } from '../../../config/pricing/wrappingPricing'
import {
  adminMockQuickActions,
  adminMockOrderOverrides,
  adminMockUploadOverrides,
} from '../../../content/adminMockContent'
import { bannerContent } from '../../../content/bannerContent'
import { catalogContent } from '../../../content/catalogContent'
import { dtfPageContent } from '../../../content/dtfContent'
import { faqContent } from '../../../content/faqContent'
import { footerContent } from '../../../content/footerContent'
import {
  homeHeroContent,
  homeProcessContent,
  homeServicesContent,
} from '../../../content/homeContent'
import { navigationContent } from '../../../content/navigationContent'
import { serviceEditorials } from '../../../content/serviceEditorials'
import { routeSeoContent } from '../../../content/routeSeoContent'
import { pricingContent } from '../../../content/pricingContent'
import { editableCatalogCategories } from '../../../catalog/categories'
import { catalogMock } from '../../../catalog/catalogMock'
import { editableCatalogProducts } from '../../../catalog/products'
import { productExperienceContent } from '../../products/product-detail/data/productExperienceContent'
import { cinematicAssets } from '../../../motion/cinematic/cinematicAssets'
import { cinematicScenes } from '../../../motion/cinematic/cinematicScenes'
import { CMS_DOCUMENT_SOURCE_PATHS } from './cmsDocumentSourcePaths'
import type { CmsDocumentDefinition } from '../types/cms'

const homeContentPayload = {
  homeHeroContent,
  homeProcessContent,
  homeServicesContent,
}

const pricingConfigPayload = {
  DTF_PRICING_CONFIG,
  printPricingConfig,
  wrappingPricingConfig,
  productPricingConfig,
}

const adminMockContentPayload = {
  adminMockOrderOverrides,
  adminMockUploadOverrides,
  adminMockQuickActions,
}

const cinematicPayload = {
  cinematicScenes,
  cinematicAssets,
}

export const cmsDefaultDocuments: CmsDocumentDefinition[] = [
  {
    id: 'home-content',
    label: 'Contenido de home',
    description: 'Hero, servicios y encabezado del proceso de la página principal.',
    sourcePath: CMS_DOCUMENT_SOURCE_PATHS.homeContent,
    type: 'section',
    zonePayloadKeys: {
      HOME_HERO: 'homeHeroContent',
      HOME_SERVICES: 'homeServicesContent',
      HOME_PROCESS: 'homeProcessContent',
    },
    zoneIds: [
      'HOME_HERO',
      'HOME_SERVICES',
      'HOME_PROCESS',
    ],
    payload: homeContentPayload,
  },
  {
    id: 'navigation-content',
    label: 'Navegacion principal',
    description: 'Marca y enlaces visibles del shell publico.',
    sourcePath: CMS_DOCUMENT_SOURCE_PATHS.navigationContent,
    type: 'config',
    zoneIds: ['NAV_MAIN'],
    payload: navigationContent,
  },
  {
    id: 'footer-content',
    label: 'Footer publico',
    description: 'Copy y enlaces del footer publico.',
    sourcePath: CMS_DOCUMENT_SOURCE_PATHS.footerContent,
    type: 'section',
    zoneIds: ['FOOTER_MAIN'],
    payload: footerContent,
  },
  {
    id: 'service-editorials',
    label: 'Servicios editoriales',
    description: 'Copy de páginas de servicio; rutas, composición visual, presupuesto y comportamiento permanecen definidos en la aplicación.',
    sourcePath: CMS_DOCUMENT_SOURCE_PATHS.serviceEditorials,
    type: 'commerce',
    zoneIds: ['SERVICE_EDITORIALS'],
    zonePayloadKeys: { SERVICE_EDITORIALS: 'service-section:editorials' },
    payload: { serviceEditorials },
  },
  {
    id: 'route-seo-content',
    label: 'Metadatos SEO de servicios',
    description: 'Títulos y descripciones para buscadores de páginas de servicio. Las rutas, indexación y datos estructurados permanecen protegidos.',
    sourcePath: CMS_DOCUMENT_SOURCE_PATHS.routeSeoContent,
    type: 'config',
    zoneIds: ['SEO_META'],
    payload: routeSeoContent,
  },
  {
    id: 'catalog-content',
    label: 'Contenido comercial del catalogo',
    description: 'Hero, paneles y bloques de lectura del catalogo.',
    sourcePath: CMS_DOCUMENT_SOURCE_PATHS.catalogContent,
    type: 'commerce',
    zoneIds: ['CATALOG_GRID'],
    payload: catalogContent,
  },
  {
    id: 'catalog-data',
    label: 'Catalogo mock',
    description: 'Productos, categorias y destacados del catalogo editable.',
    sourcePath: CMS_DOCUMENT_SOURCE_PATHS.catalogData,
    type: 'commerce',
    zoneIds: ['CATALOG_GRID', 'CATALOG_FILTERS', 'CATALOG_PRODUCTS', 'CART_RECOMMENDATIONS'],
    zonePayloadKeys: {
      CATALOG_FILTERS: 'catalog-section:categories',
      CATALOG_PRODUCTS: 'catalog-section:products',
    },
    payload: {
      catalogMock,
      editableCatalogProducts,
      editableCatalogCategories,
    },
  },
  {
    id: 'dtf-content',
    label: 'Contenido del configurador DTF',
    description: 'Mensajes, ayudas, presets y copy operacional del recorrido DTF.',
    sourcePath: CMS_DOCUMENT_SOURCE_PATHS.dtfContent,
    type: 'commerce',
    zoneIds: ['DTF_CONFIGURATOR'],
    payload: dtfPageContent,
  },
  {
    id: 'pricing-content',
    label: 'Copy comercial de carrito y checkout',
    description: 'Titulares, labels y narrativa mock de carrito y checkout.',
    sourcePath: CMS_DOCUMENT_SOURCE_PATHS.pricingContent,
    type: 'commerce',
    zoneIds: ['CART_DRAWER', 'CHECKOUT_MOCK_FLOW'],
    payload: pricingContent,
  },
  {
    id: 'pricing-config',
    label: 'Configuracion de precios mock',
    description: 'Precios base, urgencias, futuros impuestos y notas de pricing.',
    sourcePath: CMS_DOCUMENT_SOURCE_PATHS.pricingConfig,
    type: 'commerce',
    zoneIds: ['DTF_CONFIGURATOR', 'CHECKOUT_MOCK_FLOW'],
    payload: pricingConfigPayload,
  },
  {
    id: 'banner-content',
    label: 'Banners y CTA promocionales',
    description: 'Bloques promocionales y CTA de cierre.',
    sourcePath: CMS_DOCUMENT_SOURCE_PATHS.bannerContent,
    type: 'section',
    zoneIds: ['HOME_FINAL_CTA'],
    payload: bannerContent,
  },
  {
    id: 'faq-content',
    label: 'FAQ y objeciones',
    description: 'Titulares de FAQ y objeciones de home y DTF.',
    sourcePath: CMS_DOCUMENT_SOURCE_PATHS.faqContent,
    type: 'section',
    zoneIds: ['HOME_FAQ', 'DTF_CONFIGURATOR'],
    payload: faqContent,
  },
  {
    id: 'product-experience-content',
    label: 'Contenido premium de detalle de producto',
    description: 'Storytelling, galerias, CTA, recomendaciones y secciones de producto.',
    sourcePath: CMS_DOCUMENT_SOURCE_PATHS.productExperienceContent,
    type: 'commerce',
    zoneIds: [
      'PRODUCT_DETAIL',
      'PRODUCT_HERO',
      'PRODUCT_GALLERY',
      'PRODUCT_CONFIGURATOR',
      'PRODUCT_STORY',
      'PRODUCT_RECOMMENDATIONS',
      'PRODUCT_FAQ',
      'PRODUCT_FINAL_CTA',
    ],
    zonePayloadKeys: {
      PRODUCT_HERO: 'product-section:hero',
      PRODUCT_GALLERY: 'product-section:gallery',
      PRODUCT_CONFIGURATOR: 'product-section:configurator',
      PRODUCT_STORY: 'product-section:story',
      PRODUCT_RECOMMENDATIONS: 'product-section:recommendations',
      PRODUCT_FAQ: 'product-section:faq',
      PRODUCT_FINAL_CTA: 'product-section:final-cta',
    },
    payload: productExperienceContent,
  },
  {
    id: 'cinematic-home-system',
    label: 'Sistema cinematico de home',
    description: 'Escenas, placeholders y rutas esperadas de assets para la home premium.',
    sourcePath: CMS_DOCUMENT_SOURCE_PATHS.cinematicHomeSystem,
    type: 'motion',
    zoneIds: ['CINEMATIC_SCROLL_SYSTEM'],
    payload: cinematicPayload,
  },
  {
    id: 'admin-mock-content',
    label: 'Contenido interno mock admin',
    description: 'Overrides, acciones rapidas y soporte local del panel interno.',
    sourcePath: CMS_DOCUMENT_SOURCE_PATHS.adminMockContent,
    type: 'admin',
    zoneIds: ['ADMIN_DASHBOARD', 'ADMIN_ORDERS', 'ADMIN_CUSTOMERS', 'ADMIN_UPLOADS'],
    payload: adminMockContentPayload,
  },
]
