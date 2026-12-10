# Figma-to-React mapping — Phase 04

**Status:** implementation planning only. No application source or runtime behavior was changed in Phase 04 planning.

## Evidence baseline

The design source is [the Phase 03 Figma master](https://www.figma.com/design/SLWZmkktoyKNJZ0mQ175wA): 44 editable frames across 22 desktop/mobile families, 17 component sets, 124 variants, and 18 placed experience modules. This file maps those concepts to the current React application; it does not assert that Figma components already exist in production code.

The implementation uses React 19, Vite 8, TypeScript 6, hash-route dispatch, route-level `React.lazy`, feature folders, Zustand stores, a catalog registry, and mock/Supabase repository adapters. The central shell and route table are in `src/App.tsx`; public route construction is in `src/lib/navigation.ts`; the publication invariant is in `src/config/publicationPolicy.mjs`.

## Shared design-system mapping

| Figma concept | Existing application source | Integration approach |
| --- | --- | --- |
| Colors and brand | `src/features/brand/brandTokens.ts`, `src/index.css`, `src/App.css` | Reconcile tokens before implementation. The Figma logo records #E2FF41, #14ABB6 and #862F85; application tokens currently use #D9FF00, #1AD9E2 and #F014D8. Do not silently overwrite DTI or product-specific values. Define semantic CSS variables and document the approved mapping. |
| Type | Existing font declarations and page styles in `src/index.css` and `src/App.css`; typography specimens in Figma Foundations | Check actual font files, loading and fallback behavior before mapping Figma’s Barlow Condensed / Space Grotesk pair. The repository also contains an Anybody variable font asset; preserve it unless an explicit type decision replaces it. |
| Navigation and shell | `src/features/navigation/PremiumNavBar.tsx`, `DesktopCommandMenu.tsx`, `MobileCommandDrawer.tsx`; `src/App.tsx` | Keep one accessible navigation implementation. Connect Figma hierarchy to existing responsive menu and publication filters; do not create a second header. |
| Buttons, feedback and fields | `src/components/`, `src/features/live-feedback/`, `src/features/navigation/` and feature-owned forms | Reuse existing semantic controls and status behavior; align visuals through shared CSS/tokens. Audit each real state against the Figma variants rather than treating a mock variant as functional behavior. |
| Page and section framing | `src/components/PageShell.tsx`, `SectionHeader.tsx`, `CtaPanel.tsx`, `ProcessSteps.tsx`, `FAQSection.tsx` | Adapt these shared compositions to the Figma layout where their semantics match. Keep page-level art direction in feature styles. |
| Motion | `src/lib/animations.ts`, `src/lib/smoothScroll.ts`, `src/features/motion/`, `src/motion/cinematic/` | Consolidate new choreography into the existing lifecycle and reduced-motion model. Do not add a parallel Lenis instance, duplicate global scroll listeners, or run two pinned hero narratives at once. |

## Page-family mapping

| Figma family | Current route/page and reusable features | Gap or implementation decision |
| --- | --- | --- |
| Home | `#/` → `src/pages/Home.tsx`; `src/sections/home/*`; `src/motion/cinematic/CinematicHomeScroll.tsx`; `src/components/home/HomeVehicleScrollSequence.tsx` | Reuse the current home and cinematic frame-sequence infrastructure. Compare its asset manifest, reduced-motion poster, loading fallback and responsive crop with the approved Figma storyboard before extending it. |
| Catalog | `#/catalogo` → `src/pages/Catalogo.tsx`; `src/features/catalog/CategoryLandingPage.tsx`; `src/catalog/registry/catalogRegistry.ts`; `src/catalog/selectors/catalogSelectors.ts` | Keep product/category content in registries and selectors. Preserve all categories even under DTI-only publication policy. |
| DTI Innuro | `#/producto/dti-por-metro` and `#/catalogo/dti` → `src/pages/DTFPage.tsx`, `src/pages/DtiCategoryPage.tsx`, `src/features/dtf/*` | Protected flow. Preserve artwork gates, pricing, file rules, cart migration, test-payment behavior, and the DTI-only publication policy. Any visual work must be a nonfunctional adaptation with regression evidence. |
| Stickers | `#/producto/pegatinas-personalizadas` → `src/pages/ProductoPegatinasPage.tsx` and `src/features/products/product-detail/*` | Reuse product-gallery/configurator sections and existing artwork validation; a new shape selector needs product-owner confirmation and product-option data, not a Figma-only hard-coded price. |
| Textile | `#/catalogo/textil` and `#/producto/textil-personalizado` → `src/pages/TextilPage.tsx`, `ProductoTextilPage.tsx`, shared product experience | Reuse the catalog and product experience. Source the real garment/color/size inventory and authorized imagery before a lookbook is populated. |
| Van lettering | `#/producto/rotulacion-furgonetas` → `src/pages/ProductoRotulacionPage.tsx`, `src/pages/RotulacionPage.tsx`, product-detail experience | Existing product configurator infrastructure is reusable, but no verified 16-option cinematic van selector has been established in application code. Build a separately scoped, accessible, data-driven feature only after templates and service scope are supplied. |
| Wrapping / PPF | Current quote-first path via `#/presupuesto`; no distinct confirmed public page route in `src/App.tsx` | Figma is a design reference, not authority to publish new service routes, prices, guarantees or specifications. Decide offerings and route structure before implementation. |
| Commercial lettering / lighted signs | `#/servicios/carteleria` and `#/servicios/neones` → `src/pages/CarteleriaPage.tsx`, `NeonesPage.tsx`; catalog service registries | Reuse only confirmed service content. A day/night visual can be an enhancement, not evidence that every sign type is offered. |
| Banners, storefronts | Candidate content exists under catalog/service data; no independently verified dedicated page per Figma family | Confirm offerings and shared category route before adding route entries. Do not duplicate service pages to mirror frames one-for-one. |
| Graphic design | `#/portafolio`, `#/presupuesto` → `src/pages/Portafolio.tsx`, `SolicitarPresupuesto.tsx` | Keep design work a cross-product and quote choice. Populate the portfolio only with owner-authorized examples; retain confirmed billing terms and approval-before-production rules. |
| Upload guide | `#/guia`, `#/upload` → `src/pages/GuiaArchivos.tsx`; `src/features/artwork-upload/*`; `src/components/UploadGuidanceBlock.tsx` | Reuse the validated upload/acceptance flow. Do not replace technical acceptance with motion or a visual-only progress state. |
| Cart / checkout / confirmation | `#/carrito`, `#/checkout`; `src/pages/Carrito.tsx`, `Checkout.tsx`, `src/features/cart/*`, `src/store/useCartStore.ts`, `src/features/dtf/DtiStripePayment.tsx` | Existing commerce semantics remain authoritative. No real payment changes or visual promise of an unavailable payment method. Confirmation UI must reflect persisted order state. |
| Account / orders | `#/mi-cuenta`, `#/mi-cuenta/pedidos`, `#/mi-cuenta/archivos`; `src/pages/MiCuenta.tsx`, `MisPedidos.tsx`, `HistorialArchivos.tsx`, order/user stores | Reuse route and state boundaries. Static Figma confirmation does not imply authentication or access-control behavior. |
| Contact / help | `#/contacto`, `#/ayuda` → `src/pages/Contacto.tsx`, `AyudaDTI.tsx`; `LocalCoverageBlock` is available for existing location content | Verify location, contact channel, hours, review source and consent before adding a map or WhatsApp summary. Do not fabricate reviews. The current help route is DTI-specific; broaden it only if the confirmed support scope warrants it. |

The app also contains administrative routes and operational modules. Keep those out of public navigation and outside this storefront redesign; their route presence does not prove authorization.

## Reusable feature boundaries

- **Product experiences:** `src/features/products/product-detail/ProductExperiencePage.tsx` composes hero, gallery, story, specs, configurator, process, recommendations, FAQ, sticky summary and CTA sections. Prefer a product definition/configuration over a copy-pasted page.
- **Artwork:** `src/features/artwork-upload/` owns per-product rules, validation, acceptance, metadata and preview. Consumers should pass explicit product rules and preserve the DTI technical gate.
- **Cart and checkout:** `src/features/cart/` and `src/lib/cart.ts` own pricing, migration, validation and summary adapters. Keep service quotes outside direct-purchase assumptions.
- **Content and navigation:** `src/content/` and the catalog registry own editable copy/routes. `src/config/publicationPolicy.mjs` remains the final visibility gate.
- **State:** `src/store/` and feature stores own cart, order, user and UI state. Do not duplicate them in local animation state or introduce a second store for the same flow.
- **Error/loading:** reuse `RouteErrorBoundary`, the existing `Suspense` fallback, and `features/live-feedback` for meaningful runtime feedback.

## Figma-to-code handoff contract

For each implementation slice, record: Figma node/frame link; affected route(s); existing component/data/state source; token mapping; states and responsive constraints; sourced assets; and acceptance evidence. Prefer semantic HTML, labels, keyboard behavior and real state to pixel-only recreation. Use Figma component/variant names as traceable references, not generated React identifiers. If a target Figma element has no matching feature, add it within the owning feature after its data and behavior are defined.

The application currently uses `/assets/brand/ridaos-logo-main-optimized.png` in `PremiumNavBar`; Figma contains owner-supplied white/black SVG component trees. The implementation phase must verify the authorized SVG files and dark/light usage in app context, preserve intrinsic ratio, and provide dimensions/fallbacks before replacing the current web asset. No path deformation or CSS recoloring of logo artwork.

## Protected invariants and open decisions

1. Keep `src/config/publicationPolicy.mjs` and `publicationContext.tsx` behavior intact; preserve the complete catalog and fail-closed DTI-only mode.
2. Keep the existing DTI configuration, artwork gate, cart/checkout semantics and payment defaults unchanged unless a separately approved implementation scope explicitly covers them.
3. Use quote-first interactions for custom vehicle, PPF and signage work; do not invent prices, technical promises, availability or business contact data.
4. Treat contact maps and reviews as unimplemented integrations until a verified source, consent approach and authorized contact/review data exist.
5. Do not add public routes that make a Figma family look like a confirmed service.
6. This mapping is not a security review, browser QA pass, accessibility certification or performance measurement.
