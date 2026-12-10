# Frontend implementation roadmap — Phase 04 readiness

**State:** Phase 05B in progress; see [continuation checkpoint](phase-05b-continuation-checkpoint.md). Home/service routes and local policy coverage have been implemented in the working tree; browser acceptance remains incomplete. No deployment, payment activation, or remote data mutation was performed.

## Entry conditions

Before a feature starts, confirm the applicable Figma screens and unresolved Phase 04 visual issues, product/service scope, approved copy, design tokens, responsive behavior, and authorized assets. Verify current branch, base commit and dirty worktree. Preserve existing user files.

The following inputs remain owner/product decisions in the Phase 03 handoff and decision log: real vehicle templates and 16 view combinations; confirmed wrap/PPF/signage scope and technical wording; textile and print option availability; authorized review source; official contact channels and business hours; and map embed/location consent. Build placeholders into the design system, not into public claims.

## Delivery sequence and gates

| Slice | Scope | Reuse / likely change area | Exit evidence |
| --- | --- | --- | --- |
| 0. Baseline and traceability | Confirm approved 44-frame Figma source; inventory routes, assets, tokens, current DTI behavior and worktree | Read-only map in `design-to-code-mapping.md`; no feature edits | Current branch/HEAD and dirty-file inventory recorded; every Figma target linked to an existing route or marked as a route/content decision |
| 1. Design-system bridge | Map Figma semantic colors, type, spacing, focus and control states to CSS/React. Resolve the differences between Figma logo colors and `src/features/brand/brandTokens.ts` without silently changing DTI | `brandTokens.ts`, `index.css`, scoped feature styles, shared controls | Approved token mapping; dark/light logo asset test; contrast and keyboard/focus baseline; no DTI pricing/route/policy changes |
| 2. Shell and home | Align navigation, page shell, hero and first service discovery with the approved Figma direction | `PremiumNavBar`, `PageShell`, `Home.tsx`, `sections/home/*`, current cinematic modules | Desktop/mobile screenshots at representative widths; menu, route, reduced-motion and content-without-animation checks |
| 3. Product/catalog templates | Refine catalog/category/product presentation and reusable product sections for confirmed direct-purchase products | `Catalogo`, `CategoryLandingPage`, product registry, `ProductExperiencePage`, existing option/upload features | Existing routes, product options and prices stay sourced from registries; add-to-cart and artwork-validation regression evidence; no new quote-first service becomes direct purchase by accident |
| 4. Vehicle selector | Implement the 4 × 4 S/M/L/XL and coverage selector as a product-specific accessible feature only after owner-approved templates/specifications arrive | New `features/vehicle-configurator/` (proposed), backed by a typed 16-combination asset/config registry; reuse `SolicitarPresupuesto` entry and summary conventions | Every combination maps to a valid supplied asset and accessible text summary; touch/keyboard selection; static loading/reduced-motion fallback; summary survives quote and WhatsApp handoff; no invented prices |
| 5. Bespoke service pages | Add/adjust wrapping, PPF and confirmed business-signage experiences; do not mirror every Figma frame with an unverified route | Existing quote flow, `RotulacionPage`, `CarteleriaPage`, `NeonesPage`, product content definitions | Scope, route and all public claims source-approved; form/quote path recoverable; no public price or unsupported promise; existing catalog unaffected |
| 6. Textile/graphic and trust content | Add real, authorized lookbook/portfolio assets; refine contact map, verified reviews and contact CTAs only after sources and consent are resolved | `TextilPage`, `ProductoTextilPage`, `Portafolio`, `Contacto`, content registries | Asset rights/alt text recorded; no placeholder represented as client work; map loads only under the approved consent approach; reviews link to the authorized source |
| 7. Purchase and support regression | Recheck product → upload → cart → checkout → confirmation, accounts/orders, help and DTI-only/full-catalog policy after shared visual changes | Existing DTI/cart/order features and publication policy | Regression matrix passes in both intended publication modes; no real payment or remote backend activated |
| 8. Cross-site acceptance | Responsive, keyboard/accessibility, visual, performance and error-state acceptance across templates/routes | Feature-owned tests and a versioned browser QA matrix | Visual evidence per changed route/state/viewport; `npm run lint`, `npm test`, `npm run build` results recorded for the implementation change; laboratory metrics and field metrics reported separately |

## Regression guardrails

- Run the current DTI journey unchanged as a control before and after each shared-shell, product, upload, cart or checkout slice. Include valid artwork, invalid artwork, adaptation-request, price/quantity, shipping/tax, cart, checkout and confirmation states that are covered by the existing product behavior.
- Test full-catalog preview and the configured public DTI-only mode independently; preserve route gating and catalog data.
- Keep payment defaults disabled/test-only. Do not point to live keys, use real customer data, mutate remote Supabase, or change DTI-only production behavior.
- Keep new service quote estimates visibly nonbinding and sourced; custom wraps/PPF/signage remain quote-first.
- Test each new interaction with animation enabled and `prefers-reduced-motion: reduce`; ensure the same choice/state and CTA remain available without motion.

## Release controls

Implementation can be reviewed in a local or non-production preview after code and regression checks. This roadmap does not authorize pushing, merging, publishing, changing DNS, deploying Production, enabling payments, or connecting new remote services. Any such action needs its own explicit authorization and release plan.

## Tracking rule

Record each slice as **Not started**, **In progress**, **Blocked by owner input**, or **Accepted**, with the Figma frame link, code paths changed, acceptance evidence and outstanding defect IDs. Do not mark the overall storefront accepted from a single template or DTI-only check.
