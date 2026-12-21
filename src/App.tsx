import { Suspense, lazy, useCallback, useEffect, useRef, useState, type ComponentType } from 'react'
import { flushSync } from 'react-dom'
import './App.css'
import './features/brand/functionalMinimalism.css'
import './features/brand/cinematicCommerce.css'
import './features/navigation/signatureRouteMotion.css'
import NotFoundPage from './components/NotFoundPage'
import RouteErrorBoundary from './components/RouteErrorBoundary'
import { LiveToastProvider } from './features/live-feedback'
import { applySEO } from './lib/seo'
import { initSmoothScroll } from './lib/smoothScroll'
import { getCatalogFamilyHref, getProductPageHref, getPublicCtaHref, getPublicHref, legacyRouteRedirects } from './lib/navigation'
import { getCurrentHashRoute, navigateToHashRoute, normalizeHashRoute } from './lib/hashRouting'
import { focusMainContent } from './lib/skipNavigation.mjs'
import { footerContent, navigationContent } from './content'
import { BusinessContactLinks } from './components/BusinessContactLinks'
import { useCmsPreviewDocument } from './features/cms-preview'
import { PremiumNavBar } from './features/navigation'
import { PublicationContext } from './config/publicationContext'
import { useResolvedPublicationPolicy } from './config/usePublicationPolicy'
import { isPublicationRouteAllowed, resolvePublicationRoute, PUBLICATION_ROUTE_BY_KEY } from './config/publicationPolicy.mjs'
import DtiAuthCallback from './admin/components/DtiAuthCallback'
import { DTI_AUTH_CALLBACK_PATH } from './admin/services/dtiAuthFlow.mjs'
import { shouldUseSignatureRouteMotion } from './lib/signatureRouteMotion.mjs'
import { routeSeoContent } from './content/routeSeoContent'

type RouteKey =
  | 'home'
  | 'catalogo'
  | 'dtf'
  | 'carrito'
  | 'checkout'
  | 'upload'
  | 'guia'
  | 'ayuda'
  | 'portafolio'
  | 'contacto'
  | 'legal'
  | 'miCuenta'
  | 'misPedidos'
  | 'detallePedido'
  | 'historialArchivos'
  | 'admin'
  | 'adminOperations'
  | 'adminContent'
  | 'adminService'
  | 'adminAccounts'
  | 'adminReporting'
  | 'adminOrders'
  | 'adminOrderDetail'
  | 'adminUploads'
  | 'adminCustomers'
  | 'adminProduction'
  | 'presupuesto'
  | 'motionTest'
  | 'cursorTest'
  | 'notFound'
  | 'catalogoDti'
  | 'catalogoFlyers'
  | 'productTextil'
  | 'productPegatinas'
  | 'productTarjetas'
  | 'productFlyers'
  | 'productVinilo'
  | 'productRotulacion'
  | 'productAccesoriosLegacy'
  | 'legacyConfigurator'
  | 'textil'
  | 'papeleria'
  | 'carteleria'
  | 'materiales'
  | 'accesorios'
  | 'rotulacion'
  | 'neones'
  | 'serviceWrapping'
  | 'servicePpf'
  | 'serviceCommercial'
  | 'serviceStorefronts'
  | 'serviceLargeFormat'
  | 'serviceGraphic'

const routes: Record<string, RouteKey> = {
  [getPublicHref('home')]: 'home',
  [getPublicCtaHref('catalogo')]: 'catalogo',
  [getPublicCtaHref('dtf')]: 'dtf',
  '#/dtf': 'dtf',
  [getCatalogFamilyHref('catalogoDti')]: 'catalogoDti',
  [getPublicHref('textil')]: 'textil',
  '#/textil': 'textil',
  [getCatalogFamilyHref('catalogoPegatinas')]: 'accesorios',
  [getCatalogFamilyHref('catalogoTarjetas')]: 'papeleria',
  [getCatalogFamilyHref('catalogoFlyers')]: 'catalogoFlyers',
  [getCatalogFamilyHref('catalogoVinilo')]: 'materiales',
  [getPublicHref('papeleria')]: 'papeleria',
  [getPublicHref('carteleria')]: 'carteleria',
  [getPublicHref('materiales')]: 'materiales',
  [getPublicHref('accesorios')]: 'accesorios',
  '#/accesorios': 'accesorios',
  [getPublicHref('rotulacion')]: 'rotulacion',
  [getPublicHref('neones')]: 'neones',
  [getProductPageHref('productoTextil')]: 'productTextil',
  [getProductPageHref('productoPegatinas')]: 'productPegatinas',
  [getProductPageHref('productoTarjetas')]: 'productTarjetas',
  [getProductPageHref('productoFlyers')]: 'productFlyers',
  [getProductPageHref('productoVinilo')]: 'productVinilo',
  [getProductPageHref('productoRotulacion')]: 'productRotulacion',
  '#/producto/accesorios': 'productAccesoriosLegacy',
  '#/product-configurator': 'legacyConfigurator',
  [getPublicCtaHref('carrito')]: 'carrito',
  '#/checkout': 'checkout',
  [getPublicCtaHref('upload')]: 'upload',
  [getPublicCtaHref('guia')]: 'guia',
  '#/guia-archivos': 'guia',
  [getPublicHref('ayuda')]: 'ayuda',
  '#/portafolio': 'portafolio',
  [getPublicCtaHref('contacto')]: 'contacto',
  '#/legal': 'legal',
  '#/mi-cuenta': 'miCuenta',
  '#/mi-cuenta/pedidos': 'misPedidos',
  '#/mi-cuenta/pedidos/demo': 'detallePedido',
  '#/mi-cuenta/archivos': 'historialArchivos',
  '#/admin': 'admin',
  '#/admin/operations': 'adminOperations',
  '#/admin/content': 'adminContent',
  '#/admin/service': 'adminService',
  '#/admin/accounts': 'adminAccounts',
  '#/admin/reporting': 'adminReporting',
  '#/admin/orders': 'adminOrders',
  '#/admin/uploads': 'adminUploads',
  '#/admin/customers': 'adminCustomers',
  '#/admin/production': 'adminProduction',
  '#/admin/pedidos': 'adminOrders',
  '#/admin/archivos': 'adminUploads',
  [getPublicCtaHref('presupuesto')]: 'presupuesto',
  '#/solicitar-presupuesto': 'presupuesto',
  '#/motion-test': 'motionTest',
  '#/cursor-test': 'cursorTest',
  '#/servicios/wrapping': 'serviceWrapping',
  '#/servicios/ppf': 'servicePpf',
  '#/servicios/rotulacion-comercial': 'serviceCommercial',
  '#/servicios/escaparates': 'serviceStorefronts',
  '#/servicios/lonas-carteleria': 'serviceLargeFormat',
  '#/servicios/diseno-grafico': 'serviceGraphic',
}

/**
 * Editable Zone: NAV_MAIN
 * Content: src/content/navigationContent.ts
 * Visual component: src/App.tsx
 */
const Catalogo = lazy(() => import('./pages/Catalogo'))
const Home = lazy(() => import('./pages/Home'))
const DtiCategoryPage = lazy(() => import('./pages/DtiCategoryPage'))
const DTFPage = lazy(() => import('./pages/DTFPage'))
const TextilPage = lazy(() => import('./pages/TextilPage'))
const PapeleriaPage = lazy(() => import('./pages/PapeleriaPage'))
const FlyersPage = lazy(() => import('./pages/FlyersPage'))
const CarteleriaPage = lazy(() => import('./pages/CarteleriaPage'))
const MaterialesPage = lazy(() => import('./pages/MaterialesPage'))
const AccesoriosPage = lazy(() => import('./pages/AccesoriosPage'))
const RotulacionPage = lazy(() => import('./pages/RotulacionPage'))
const NeonesPage = lazy(() => import('./pages/NeonesPage'))
const ProductoTextilPage = lazy(() => import('./pages/ProductoTextilPage'))
const ProductoPegatinasPage = lazy(() => import('./pages/ProductoPegatinasPage'))
const ProductoTarjetasPage = lazy(() => import('./pages/ProductoTarjetasPage'))
const ProductoFlyersPage = lazy(() => import('./pages/ProductoFlyersPage'))
const ProductoViniloPage = lazy(() => import('./pages/ProductoViniloPage'))
const ProductoRotulacionPage = lazy(() => import('./pages/ProductoRotulacionPage'))
const ProductoAccesoriosPage = lazy(() => import('./pages/ProductoAccesoriosPage'))
const LegacyProductConfiguratorPage = lazy(() => import('./pages/LegacyProductConfiguratorPage'))
const Carrito = lazy(() => import('./pages/Carrito'))
const Checkout = lazy(() => import('./pages/Checkout'))
const GuiaArchivos = lazy(() => import('./pages/GuiaArchivos'))
const AyudaDTI = lazy(() => import('./pages/AyudaDTI'))
const Portafolio = lazy(() => import('./pages/Portafolio'))
const Contacto = lazy(() => import('./pages/Contacto'))
const Legal = lazy(() => import('./pages/Legal'))
const MiCuenta = lazy(() => import('./pages/MiCuenta'))
const MisPedidos = lazy(() => import('./pages/MisPedidos'))
const DetallePedido = lazy(() => import('./pages/DetallePedido'))
const HistorialArchivos = lazy(() => import('./pages/HistorialArchivos'))
const SolicitarPresupuesto = lazy(() => import('./pages/SolicitarPresupuesto'))
const MotionTest = lazy(() => import('./pages/MotionTest'))
const CursorTestPage = lazy(() => import('./pages/CursorTestPage'))
const ServiceWrappingPage = lazy(() => import('./pages/services/ServicioWrapping'))
const ServicePpfPage = lazy(() => import('./pages/services/ServicioPpf'))
const ServiceCommercialPage = lazy(() => import('./pages/services/RotulacionComercial'))
const ServiceStorefrontsPage = lazy(() => import('./pages/services/Escaparates'))
const ServiceLargeFormatPage = lazy(() => import('./pages/services/LonasCarteleria'))
const ServiceGraphicPage = lazy(() => import('./pages/services/DisenoGrafico'))
const DashboardPage = lazy(() => import('./admin/pages/DashboardPage'))
const AdminControlCenterPage = lazy(() => import('./admin/pages/AdminControlCenterPage'))
const ContentStudioPage = lazy(() => import('./admin/pages/ContentStudioPage'))
const ClientServicePage = lazy(() => import('./admin/pages/ClientServicePage'))
const AccountsPage = lazy(() => import('./admin/pages/AccountsPage'))
const ReportingPage = lazy(() => import('./admin/pages/ReportingPage'))
const OrdersPage = lazy(() => import('./admin/pages/OrdersPage'))
const OrderDetailPage = lazy(() => import('./admin/pages/OrderDetailPage'))
const UploadsPage = lazy(() => import('./admin/pages/UploadsPage'))
const CustomersPage = lazy(() => import('./admin/pages/CustomersPage'))
const ProductionPage = lazy(() => import('./admin/pages/ProductionPage'))
const PremiumCursor = lazy(() => import('./components/system/PremiumCursor'))

function supportsDesktopMotion() {
  return typeof window !== 'undefined' &&
    window.matchMedia('(min-width: 921px) and (prefers-reduced-motion: no-preference)').matches
}

function usePremiumCursorEligibility() {
  const [eligible, setEligible] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches,
  )

  useEffect(() => {
    const queries = [
      window.matchMedia('(hover: hover)'),
      window.matchMedia('(pointer: fine)'),
      window.matchMedia('(prefers-reduced-motion: no-preference)'),
    ]
    const syncEligibility = () => setEligible(queries.every((query) => query.matches))
    queries.forEach((query) => query.addEventListener('change', syncEligibility))
    syncEligibility()

    return () => queries.forEach((query) => query.removeEventListener('change', syncEligibility))
  }, [])

  return eligible
}

const pageComponents: Record<RouteKey, ComponentType> = {
  home: Home,
  catalogo: Catalogo,
  catalogoDti: DtiCategoryPage,
  dtf: DTFPage,
  textil: TextilPage,
  papeleria: PapeleriaPage,
  catalogoFlyers: FlyersPage,
  carteleria: CarteleriaPage,
  materiales: MaterialesPage,
  accesorios: AccesoriosPage,
  rotulacion: RotulacionPage,
  neones: NeonesPage,
  serviceWrapping: ServiceWrappingPage,
  servicePpf: ServicePpfPage,
  serviceCommercial: ServiceCommercialPage,
  serviceStorefronts: ServiceStorefrontsPage,
  serviceLargeFormat: ServiceLargeFormatPage,
  serviceGraphic: ServiceGraphicPage,
  productTextil: ProductoTextilPage,
  productPegatinas: ProductoPegatinasPage,
  productTarjetas: ProductoTarjetasPage,
  productFlyers: ProductoFlyersPage,
  productVinilo: ProductoViniloPage,
  productRotulacion: ProductoRotulacionPage,
  productAccesoriosLegacy: ProductoAccesoriosPage,
  legacyConfigurator: LegacyProductConfiguratorPage,
  carrito: Carrito,
  checkout: Checkout,
  upload: GuiaArchivos,
  guia: GuiaArchivos,
  ayuda: AyudaDTI,
  portafolio: Portafolio,
  contacto: Contacto,
  legal: Legal,
  miCuenta: MiCuenta,
  misPedidos: MisPedidos,
  detallePedido: DetallePedido,
  historialArchivos: HistorialArchivos,
  admin: AdminControlCenterPage,
  adminOperations: DashboardPage,
  adminContent: ContentStudioPage,
  adminService: ClientServicePage,
  adminAccounts: AccountsPage,
  adminReporting: ReportingPage,
  adminOrders: OrdersPage,
  adminOrderDetail: OrderDetailPage,
  adminUploads: UploadsPage,
  adminCustomers: CustomersPage,
  adminProduction: ProductionPage,
  presupuesto: SolicitarPresupuesto,
  motionTest: MotionTest,
  cursorTest: CursorTestPage,
  notFound: NotFoundPage,
}

function getRouteFromHash(hash: string): RouteKey {
  const normalizedHash = normalizeHashRoute(hash)

  if (!normalizedHash || normalizedHash === '#') {
    return 'home'
  }

  if (normalizedHash.startsWith('#/admin/orders/')) {
    return 'adminOrderDetail'
  }

  if (normalizedHash === '#/admin/pedidos/demo') {
    return 'adminOrderDetail'
  }

  return routes[normalizedHash] ?? 'notFound'
}

function PageLoadingFallback() {
  return (
    <section className="page-loading-shell" aria-live="polite">
      <div className="page-loading-mark" />
      <p>Cargando seccion...</p>
    </section>
  )
}

function App() {
  const isDtiAuthCallback = window.location.pathname === DTI_AUTH_CALLBACK_PATH
  const publicationPolicy = useResolvedPublicationPolicy(window.location.hostname)
  const previewRouteSeo = useCmsPreviewDocument('src/content/routeSeoContent.ts', routeSeoContent)
  const [currentHashRoute, setCurrentHashRoute] = useState(() => getCurrentHashRoute())
  const [route, setRoute] = useState<RouteKey>(() => {
    const initialRoute = getRouteFromHash(getCurrentHashRoute())
    return resolvePublicationRoute(initialRoute, publicationPolicy) as RouteKey
  })
  const [signatureMotionSequence, setSignatureMotionSequence] = useState(0)
  const previousRouteRef = useRef(route)
  const previousHashRouteRef = useRef(currentHashRoute)
  const activeViewTransitionRef = useRef<{ skipTransition?: () => void } | null>(null)
  const [isHeaderHidden, setIsHeaderHidden] = useState(false)
  const [isHeaderSolid, setIsHeaderSolid] = useState(false)
  const cursorEligible = usePremiumCursorEligibility()
  const lastScrollYRef = useRef(0)

  const resolveVisibleRoute = useCallback((hash: string): { route: RouteKey; hash: string } => {
    const rawRoute = getRouteFromHash(hash)
    const resolvedKey = resolvePublicationRoute(rawRoute, publicationPolicy)
    const resolvedHash = PUBLICATION_ROUTE_BY_KEY[resolvedKey] ?? hash
    return {
      route: getRouteFromHash(resolvedHash),
      hash: resolvedKey === 'dtf' || !isPublicationRouteAllowed(hash, publicationPolicy) ? resolvedHash : hash,
    }
  }, [publicationPolicy])

  useEffect(() => {
    if (isDtiAuthCallback) return
    const smoothScroll = initSmoothScroll()
    let cancelled = false

    if (supportsDesktopMotion()) {
      void import('./lib/animations').then(({ syncScrollTriggerWithLenis }) => {
        if (!cancelled) syncScrollTriggerWithLenis()
      }).catch(() => undefined)
    }

    const syncRoute = () => {
      const nextHashRoute = getCurrentHashRoute()
      const redirectTarget = legacyRouteRedirects[nextHashRoute]

      if (redirectTarget) {
        navigateToHashRoute(redirectTarget)
        return
      }

      const visible = resolveVisibleRoute(nextHashRoute)
      if (previousRouteRef.current === visible.route && previousHashRouteRef.current === nextHashRoute) return

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const useSignatureMotion = shouldUseSignatureRouteMotion(previousRouteRef.current, visible.route, reducedMotion)
      previousRouteRef.current = visible.route
      previousHashRouteRef.current = nextHashRoute

      const updateRoute = () => {
        flushSync(() => {
          setCurrentHashRoute(nextHashRoute)
          setRoute(visible.route)
          if (useSignatureMotion) setSignatureMotionSequence((sequence) => sequence + 1)
        })
      }

      const viewTransitionDocument = document as Document & {
        startViewTransition?: (update: () => void) => {
          ready?: Promise<unknown>
          updateCallbackDone?: Promise<unknown>
          finished?: Promise<unknown>
          skipTransition?: () => void
        }
      }

      if (useSignatureMotion && viewTransitionDocument.startViewTransition) {
        const activeTransition = activeViewTransitionRef.current
        if (activeTransition) {
          activeViewTransitionRef.current = null
          activeTransition.skipTransition?.()
          updateRoute()
          return
        }

        try {
          const transition = viewTransitionDocument.startViewTransition(updateRoute)
          activeViewTransitionRef.current = transition
          void transition.ready?.catch(() => undefined)
          void transition.updateCallbackDone?.catch(() => undefined)
          void transition.finished?.then(
            () => { if (activeViewTransitionRef.current === transition) activeViewTransitionRef.current = null },
            () => { if (activeViewTransitionRef.current === transition) activeViewTransitionRef.current = null },
          )
        } catch {
          updateRoute()
        }
      } else {
        updateRoute()
      }
    }

    syncRoute()
    window.addEventListener('hashchange', syncRoute)

    return () => {
      cancelled = true
      window.removeEventListener('hashchange', syncRoute)
      smoothScroll.destroy()
    }
  }, [isDtiAuthCallback, publicationPolicy, resolveVisibleRoute])

  useEffect(() => {
    const smoothScroll = initSmoothScroll()
    smoothScroll.scrollToTop(smoothScroll.isReducedMotion())
    let cancelled = false

    if (supportsDesktopMotion()) {
      void import('./lib/animations').then(({ refreshScrollNarrative }) => {
        if (!cancelled) refreshScrollNarrative()
      }).catch(() => undefined)
    }

    return () => {
      cancelled = true
    }
  }, [route])

  useEffect(() => {
    applySEO(resolveVisibleRoute(currentHashRoute).hash, previewRouteSeo)
  }, [currentHashRoute, previewRouteSeo, publicationPolicy, resolveVisibleRoute])

  useEffect(() => {
    let frame = 0

    const syncHeader = () => {
      frame = 0
      const currentY = window.scrollY
      const delta = currentY - lastScrollYRef.current
      const nearTop = currentY < 48

      setIsHeaderSolid(currentY > 18)

      if (nearTop) {
        setIsHeaderHidden(false)
      } else if (delta > 10 && currentY > 140) {
        setIsHeaderHidden(true)
      } else if (delta < -10) {
        setIsHeaderHidden(false)
      }

      lastScrollYRef.current = currentY
    }

    const requestHeaderSync = () => {
      if (frame) {
        return
      }

      frame = window.requestAnimationFrame(syncHeader)
    }

    syncHeader()
    window.addEventListener('scroll', requestHeaderSync, { passive: true })

    return () => {
      if (frame) {
        window.cancelAnimationFrame(frame)
      }
      window.removeEventListener('scroll', requestHeaderSync)
    }
  }, [])

  const visibleRoute = resolveVisibleRoute(currentHashRoute)
  const ActivePage = pageComponents[visibleRoute.route] ?? NotFoundPage
  const previewNavigation = useCmsPreviewDocument(
    'src/content/navigationContent.ts',
    navigationContent,
  )
  const previewFooter = useCmsPreviewDocument(
    'src/content/footerContent.ts',
    footerContent,
  )

  if (isDtiAuthCallback) return <DtiAuthCallback />

  return (
    <PublicationContext.Provider value={publicationPolicy}>
      {cursorEligible ? (
        <Suspense fallback={null}>
          <PremiumCursor />
        </Suspense>
      ) : null}
      <LiveToastProvider>
        <div className="app-shell">
          <a
            className="skip-link"
            href="#main-content"
            onClick={(event) => {
              focusMainContent(event, document.getElementById('main-content'))
            }}
          >
            Saltar al contenido
          </a>
          <div className="app-grid" aria-hidden="true" />
          {/* Editable Zone: NAV_MAIN | Content: src/content/navigationContent.ts */}
          <header
            className={`site-header${visibleRoute.route === 'home' ? ' site-header--overlay' : ''}${
              isHeaderHidden ? ' site-header--hidden' : ''
            }${isHeaderSolid ? ' site-header--solid' : ''}`}
          >
          <PremiumNavBar
            brandLabel={previewNavigation.brandLabel}
            currentHashRoute={visibleRoute.hash}
            signatureMotionSequence={signatureMotionSequence}
          />
          </header>

          <main className={`page-shell${visibleRoute.route === 'home' ? ' page-shell--home' : ''}`} id="main-content" tabIndex={-1}>
            <div
              key={signatureMotionSequence}
              className={signatureMotionSequence ? 'route-transition-content route-transition-content--signature' : 'route-transition-content'}
            >
              <RouteErrorBoundary fallback={<NotFoundPage />}>
                <Suspense fallback={<PageLoadingFallback />}>
                  <ActivePage />
                </Suspense>
              </RouteErrorBoundary>
            </div>
          </main>

          {/* Editable Zone: FOOTER_MAIN | Content: src/content/footerContent.ts */}
          <footer className="site-footer">
            <p>{publicationPolicy.dtiOnlyMode
              ? 'DTI Innuro por metro · impresión transfer textil con revisión técnica en Ridaos Print BCN.'
              : previewFooter.description}</p>
            <div className="footer-links">
              {previewFooter.links.filter((link) => isPublicationRouteAllowed(link.href, publicationPolicy)).map((link) => (
                <a data-cursor="interactive" href={link.href} key={link.href}>
                  {link.label}
                </a>
              ))}
            </div>
            <BusinessContactLinks compact />
            <p className="site-footer__terms">Diseño gráfico disponible para cualquier servicio: 35 €/h + IVA, con presupuesto y aceptación previa.</p>
          </footer>
        </div>
      </LiveToastProvider>
    </PublicationContext.Provider>
  )
}

export default App
