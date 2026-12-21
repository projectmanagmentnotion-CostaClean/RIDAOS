# Master roadmap

## Resume update — product CMS section scoping · 2026-12-21

The product detail editor now projects only the selected editorial section across product families and merges draft edits back without changing sibling fields. Product FAQ, final CTA and configurator zones resolve to the product experience document instead of earlier overlapping FAQ, banner or pricing documents. `PRODUCT_SPECS` remains outside this editorial document because its visible values come from catalog and option definitions. Local verification: 217/217 tests, lint, TypeScript/Vite build and diff check PASS. Preview deploy/render confirmation remains pending; no external application settings or Production resources changed.

## Active consolidation — 2026-12-18

Phase 12B code is on `feat/ridaos-phase-12b-automotive-carousel` at source commit `e167af2ef77fa10c9f3e9b595bc739161a012a89`; current documentation HEAD is `c8aa1905b6fc9258f23bdd7e92b874be6e1ec31a`. The existing Ridaos Vercel project remotely built a direct local archive via `vercel deploy --archive=tgz --environment preview`; no GitHub push or production promotion occurred. New protected Preview: [Ridaos Phase 12B](https://ridaos-89msf3doi-projectmanagmentnotion-costacleans-projects.vercel.app/), deployment `dpl_ETGLv7QuHvYvbDzkby5QCzkHFLSZ`, `READY`, `target=preview`, `productionUrl=null`, and Vercel Authentication enabled. Anonymous HTTP redirected to Vercel SSO (302); authenticated Chrome loaded Home, vans (12 designs and all 16 options) and DTI. Archive deployments do not carry a Git source SHA; provenance is the local commit above. The CLI dry-run reported the outgoing archive chunk and 332 excluded paths, including `.env.local`, browser profiles, QA artifacts, backups, docs, scripts, tests and `.git`.

DTI remains fail-closed and uncertified on this Preview: the three `VITE_DTI_*` settings exist only in the Preview environment but are bound to two older Git branches, while this deployment has no Git branch binding. The product page visibly states local test mode and keeps checkout disabled. Do not widen environment scopes without the owner's express approval. Previous local results remain 189/189 tests, lint, TypeScript, build and diff check passed on the source commit; no code changed in this deployment turn. Current release is **NO-GO** pending DTI QA environment binding/certification, contrast review on complex imagery, full-route native 200% zoom/accessibility acceptance and performance follow-up. Lighthouse evidence remains laboratory-only; van baseline was Performance 84, LCP 4.5s, CLS 0, TBT 90ms. Production remains on `main` SHA `1b21fb68d527fc73b6c15280ac0a7f0c34bcab4e`.

Phase 13B dashboard design-system foundation uses the existing scoped operational tokens, React Aria Components for dashboard tabs, and TanStack Table for the five-row demo list; no virtualization is warranted by that fixture. Legacy operations remain explicitly simulated and DTI stays separate. No operational or customer data integration has begun. Details: [deployment checkpoint](phase-12b-13b-preview-deployment-checkpoint-2026-12-18.md).

### Phase 13 product scope — owner reset 2026-12-20

The forward product scope is **Ecommerce**, **Customer Area**, and **RIDAOS Web Control Center**. The previous Phase 13A operations sitemap and proposed roles are retained as historical audit material only. Do not plan new CRM, ERP, standalone accounting or invoicing, employee management, business inventory, or advanced production management: RIDAOS already has business-management software. Do not delete existing modules until route, import, persistence, security and test dependencies have been audited. Existing demo modules must stay clearly labelled and must not imply real business records or permissions.

Framework check: the master repository `VERSION` is 1.4.0, while its `CHANGELOG.md` labels 1.3.0 as stable and 1.4.0 as a candidate. The latest stable is therefore DDF 1.3.0; this project's adoption remains pinned at 1.1.0. The project's local `framework/` copy is still 1.1.0 and the separate working copy is 1.2.0, so neither should be used to infer current master status. Review the release diff and project-specific acceptance before changing the pin; do not replace AGENTS.md or silently migrate the adopted framework. Sources: [master VERSION](https://github.com/projectmanagmentnotion-CostaClean/digital-development-framework/blob/main/VERSION), [master CHANGELOG](https://github.com/projectmanagmentnotion-CostaClean/digital-development-framework/blob/main/CHANGELOG.md), [master AGENTS.md](https://github.com/projectmanagmentnotion-CostaClean/digital-development-framework/blob/main/AGENTS.md), and [knowledge README](https://github.com/projectmanagmentnotion-CostaClean/digital-development-framework/blob/main/knowledge/README.md).

| Phase | Current objective | Current state | Completion gate |
| --- | --- | --- | --- |
| 13B · Web Control Center | Consolidate app shell, navigation, demo/live states, reusable filters/tables and responsive contexts using existing React Aria Components and TanStack Table | Foundation and route grouping implemented; sample screens remain explicitly local. Content zone list now paginates at eight entries and advanced JSON is collapsed by default. | Authenticated visual review of this change, responsive/keyboard acceptance, and verified loading/error/empty states on connected repositories. |
| 13C · CMS | Secure products/categories/prices/services/content/media/SEO drafts, preview, versions and recovery | Browser-local drafts, preview, export/import and a bounded 20-version local history with restore exist. No shared persistence, authenticated approval, server audit or publication. | Auth/RLS, server-side validation, audit and recovery verified in a separately authorized QA project; no public publishing from this phase. |
| 13D · Ecommerce | Consolidate cart, checkout, guest purchase, server price checks, Stripe Payment Element, wallet availability, payment idempotency, secure artwork and quotes | DTI implementation and isolated QA controls exist; other catalog purchases remain quote-first. The latest general Preview remains fail-closed and is not certified for DTI checkout. | DTI-only Production policy retained; current Preview sandbox proof, server validation and replay/cleanup tests; no live payment or real email. |
| 13E · Customer Area | Real sign-in, personal/business profile, addresses, order/quote/file history and tracking | Only existing DTI guest-order access is backed by the specific DTI flow. General account, address and cross-service history are not connected. | Auth providers, privacy/legal basis, account ownership and RLS approved and tested in QA. |
| 13F · Security/integrations | Supabase Auth/RLS, server-enforced roles, admin MFA/audit, abuse controls, Stripe/Brevo and existing-business-software connector if an authorized interface exists | DTI and quote safeguards are scoped to their existing flows; a general CMS/ecommerce/customer QA boundary and shared schema are absent. | Least privilege, environment isolation, recovery, observability and owner-approved external scope; no Production mutation. |

Current external blocker: the read-only Supabase connector inventory confirms Ridaos DTI QA and DTI Production, but no general Ridaos QA project. SARIBA QA belongs to another organization and is not a candidate. DTI QA must remain separate from general administration. Implementing shared CMS, accounts, ecommerce and role policies requires a separately authorized non-production project and owner-approved account/data scope. Do not repurpose the DTI schema or write to a remote project as a substitute.

### Phase 12 exit criteria

| Workstream | State | Evidence / remaining gate |
| --- | --- | --- |
| Branch graph | Local ancestry verified; no merge to main | [Consolidation report](phase-12-final-consolidation.md); DTI worktree remains separate |
| Commercial UX | Compactness and category hero typography corrected; final visual signoff remains partial | 37 routes × seven widths geometry + 74 full-page captures across 390/1440; follow-up: 12 product/service routes × 320/390/768 (36 Chromium/Axe runs) with zero confirmed violations/overflow/errors; mobile product upload flows compacted and rechecked at 320/390 with no overflow or confirmed Axe violations; contrast-in-imagery and full-route zoom remain for review |
| Automotive | Protected Preview visual check complete | 12 authorized designs render in the single-van carousel; 24 responsive WebP files are packaged from private originals; configurator retains 16 independent options |
| Signature Motion | Implemented on eligible routes; forms/checkout excluded, history and reduced motion checked | Focused `signature-motion.json`; full-route and assistive-technology certification still open |
| Performance | Reproducible Lighthouse 13.9 mobile lab baseline on Home, van product and DTI; focused 30-run unthrottled Chromium sample recorded separately | Van route remains a lab optimization item (Performance 84, LCP 4.5 s). Local measurements are not field data; full route coverage and any field Web Vitals remain unavailable. |
| Release | Not ready | Updated UI is on protected Preview; DTI QA values exist only on older branch scopes; complex-surface contrast and reproducible local lab performance gates remain. At an effective 320 CSS px (equivalent narrow reflow check for 200% zoom), dashboard content fits with no document overflow; actual browser zoom still needs confirmation. |

Latest Preview load observation (2026-12-18): vehicle route Navigation Timing 268.2 ms DOMContentLoaded / 453.7 ms load in one Chrome session; 109 resource entries, including about 2.52 MB transferred WebP. This does not close standardized LCP/CLS/TBT; early instrumentation is still blocked in the current browser bridge.

### Phase 13B start

Phase 13B follows the owner-approved Web Control Center scope, not the superseded operations/ERP proposal. The shell consolidation groups ecommerce, content and control-center destinations, labels existing local demos, and shows unfinished destinations as non-interactive status text. Legacy screens remain routable and marked as samples until their dependencies are audited. The demo has no real ecommerce, customer or general Supabase records. DTI remains separately gated. TanStack Virtual remains unnecessary for the five-row fixture; use it only if a real, measured list justifies it.

Phase 13C local boundary: Content Studio edits browser-local drafts. Saved overrides and preview flags use this browser's localStorage; exports are local JSON downloads. This is not a connected CMS, shared revision history, authenticated approval, or server publication. The UI states those limits explicitly. The site map is navigation metadata, not content: it remains the index for 115 zones but is no longer loaded as an editable JSON document. Real multi-user CMS remains gated on a separately authorized QA Auth/RLS implementation and data model; no remote CMS data is claimed.

### Phase 13B CMS density follow-up — 2026-12-20

The 115-zone local CMS index is now rendered eight items at a time with an accessible result range and previous/next navigation; the current page is clamped when filters shorten the result set. Advanced JSON starts collapsed using native disclosure semantics. Draft persistence and preview remain browser-local. Two focused pagination tests cover page boundaries and filter shrinkage. Local compiled Preview did not open in the isolated Chrome environment (`ERR_CONNECTION_TIMED_OUT` to loopback); no visual-browser acceptance is claimed for this change. `npm test` passed 196/196; lint and TypeScript/Vite build passed. No remote service or Production setting changed.

Follow-up: remove the read-only `siteMap` registry from the list of editable CMS documents. It was being selected first and rendered all 115 metadata records as form fields, defeating pagination and implying that route metadata was normal content. The map remains available for lookup; only actual content/configuration documents enter the draft editor. Regression test added. Final focused check: `npm test` 197/197; lint and TypeScript/Vite build PASS.

### Phase 13C section editor follow-up — 2026-12-20

Home zones share one source document. The visual editor now projects only the selected mapped section and merges edits back into that document while preserving sibling sections; raw JSON remains the complete document for advanced editing and export. The seven Home zone mappings are explicit. Tests cover projection, sibling preservation and unchanged whole-document behavior for unmapped documents. Full suite: 199/199; lint, TypeScript/Vite build and diff check PASS. This remains browser-local draft editing, not shared persistence or publishing.

Commit `a7553e20dfd9b7c0644c266c02a7c3f75d153ea8` is deployed to the protected Preview (`dpl_3EpA16wCvhir1BuCtfCRWAZ9oUGc`, READY, HTTP 200). Authenticated browser check confirmed Home hero and metrics zones render their own respective fields. No environment variables or external services changed.

### Phase 13C local revision recovery — 2026-12-20

Commit `75b4a567a3327e8610918c878c6f18332ca0d83c` adds up to 20 saved browser-local revisions per document and can restore one as a new local version. Existing v1 local overrides are read and migrated to the v2 state shape without deleting them. Restore and reset remain local to the current browser. No shared CMS or server audit is claimed.

Protected Preview `dpl_CP2fiGfZhTuYGCPwFjTDX5dYvd5x` is READY (HTTP 200, Vercel authentication). Authenticated browser QA saved two synthetic local revisions, restored the first as a third, then reset the browser-local test state to zero overrides and zero revisions. No user quote or other personal data was used or transmitted. Full verification: 202/202 tests, lint, build and diff check PASS.

### Phase 13D quote boundary check — 2026-12-20

The quote API has body, consent/version, origin, idempotency, rate-limit and sandbox gates, but the client adapter remains local-only. A read-only Preview variable-name check found the provider key in Preview scope, while the provider approval, DPA/privacy, sender, rate-limit configuration and quote origin settings required to enable the endpoint were absent. No values were read or changed and no email was sent. The endpoint remains fail-closed until its full approval set is configured; Production remains DTI-only.

### Phase 13B Control Center home — 2026-12-20

Commit `4c4146af8b02b54918eaa4a595919f6c35925ec1` puts the truthful `/admin` state view in place for Ecommerce, local CMS drafts, customer-area connection, and local account/integration samples. It does not show mock production KPIs as if they were live. The former operations dashboard remains accessible at `/admin/operations` and is still marked as sample data. Protected Preview deployment `dpl_DLoSef2diqUN1EcyLej677JpBr5Z` is READY (HTTP 200, Vercel authentication). Authenticated browser review covered desktop and 390 px mobile; no horizontal overflow was present. QA: 201/201 tests, lint, TypeScript/Vite build and diff check PASS. Phase 13 remains open; general QA project and data-boundary approval remain prerequisites for shared CMS/accounts.

### Phase 13B local laboratory follow-up — 2026-12-18

Lighthouse 13.9.0 on the existing local build reported mobile scores Home 96, van product 84, and DTI product 95; Accessibility was 100 on each route. Corresponding LCP was 2.6 s, 4.5 s, and 2.7 s; CLS 0.064, 0, and 0; TBT 30 ms, 90 ms, and 130 ms. This narrows the next performance work to the van route while retaining lab-only status. Local Vite Preview cannot serve Vercel's host-aware SEO function, so robots/sitemap Lighthouse failures there are not treated as production defects. Full site and production-like endpoint verification remain open; see the resume checkpoint.

The public shell now avoids loading the CMS editor's default-document data. Focused browser verification still found all 14 editable documents in Admin and the van product rendered without console errors. The isolated build reduced its route Lighthouse transfer by about 13 KB overall, but van Performance remained 84 and LCP 4.5 s; investigate deeper route loading before considering the performance gate closed.

### Phase 13B isolated browser follow-up — 2026-12-18

Three fresh unthrottled Chromium runs per route/viewport (Home, DTI, vans, Admin, Orders at 390/1440 px) completed 30 checks against compiled `dist`: zero confirmed Axe violations, overflow, broken images, console/page errors, or failed requests. Contrast remains incomplete for human review; the check is not full-site certification. Local unthrottled LCP medians were 408/408/408/72/376 ms at 390 px and 524/452/436/392/120 ms at 1440 px in that route order; report these only as browser-local lab observations, not standardized Lighthouse or field metrics. The established Lighthouse mobile baseline remains Home 96, vans 84 (LCP 4.5 s), DTI 95. Native 200% zoom and complex-surface contrast remain open; see the resume checkpoint for method and limits.

### Phase 13A exit criteria

The comparison matrix and ADR in [Phase 13A dashboard architecture](phase-13a-dashboard-architecture.md) remain historical evidence. Its CRM, finance, inventory, employee and advanced-production proposals are superseded for forward planning by the scope reset above. Existing implementations remain preserved while their dependencies and security are audited.

La [Preview de revisión de Phase 11B](https://ridaos-crnu3wh7a-projectmanagmentnotion-costacleans-projects.vercel.app/#/portafolio) figura READY con protección SSO. El [checkpoint](phase-11b-checkpoint.md) recoge los pendientes de fotografía y aprobación.

## Phase 11B · Reutilización visual

La [revisión automotriz](phase-11b-automotive-reuse.md) recupera doce resultados y mantiene el showroom local separado del configurador. Los derechos de los doce diseños están confirmados para Preview privada. La privacidad y fidelidad requieren aprobación individual. La publicación en Production sigue sin autorizarse.

| Step | Owner | Deliverable | Gate |
| --- | --- | --- | --- |
| 0. Audit/governance | Coordinator + all role reviewers | This phase-one baseline, branch, roles, risks, decisions | Scope and base verified |
| A. Stitch concepts | Design Director + UX Specialist | Existing 22 desktop/mobile concept families | Completed; Industrial Cinema approved |
| B. Figma system | Design Director + UX Specialist | Tokens, components/states, responsive layouts, journeys, prototype | Master and 44 frames assembled; complete screenshot acceptance pending |
| C. Motion | Design Director + Motion Design Specialist | Sixteen page/service storyboards, timings, static fallbacks, reduced-motion behavior | Motion is implemented in shared/page CSS and GSAP sequences where they add value; the 4×4 van selector has a labeled conceptual transition. See the Phase 08 checkpoint and Phase 09 retrospective. Original-photo crossfades and matched before/after experiences remain asset-dependent; full route/state motion acceptance is not claimed. |
| D. Phase 05 implementation | Frontend Architect + role reviewers | Home/service discovery, six editorial quote-first routes, local quote/contact draft, van selector, SEO/sitemap updates | Implemented locally in part; contact endpoint, authorized assets and service facts remain owner gates |
| E. QA | Visual QA Engineer + UX Specialist | Browser route matrix, responsive and interaction checks, regression, asset inventory | 22 routes structurally checked at 320/1440 px; preceding seven-width sweep recorded. Van 16-state quote handoff and mobile menu keyboard interaction now checked live. Full Figma render, E2E, WCAG 2.2 AA, 200% zoom, lab and field performance acceptance remain open |
| 06A. Release-candidate readiness | Design Director + Frontend + Performance | Truthful public copy, final assets, commerce/contact acceptance, QA evidence and retrospective | Local review candidate only; not ready for RC until blockers in Phase 05C + 06A report close |
| 06B. React stabilization | Frontend Architect + Visual QA Engineer | Reproduce and correct state-update loop; regression protection; repeated-route console check | Product artwork callback/context loop reproduced and fixed locally; two regression tests plus three browser SPA cycles across 22 families pass; current suite 136/136 |
| 07A. Release-candidate evidence | Design Director + Motion + Accessibility + Performance | Unified 22-family quality matrix, production build QA, asset production guide, commerce/security audit and owner gates | 22-family matrix, 154 full-page captures, repeated SPA route loop, owner asset sheet and read-only DTI QA audit recorded. RC is not ready: approved media, full per-route zoom/contrast/assistive-technology acceptance, isolated DTI TEST transaction and owner facts remain open |
| Release decision | Owner | Separate launch decision | Requires explicit publication authorization |

## Sequence and dependencies

Do not generate more general Stitch proposals; continue from the approved concepts. Protect DTI Performance Lab as the publication priority, preserve full catalog code/content, and keep the DTI-only policy unchanged. Do not implement payment, authentication, or quote/contact submission from static prototypes. Resolve asset, contact, review-source, and service-scope questions before claims or examples reach a public UI. Complete screenshot review and runtime browser QA before design acceptance or implementation.
# Phase 11 — Cierre de experiencia visual

Implementación y comprobaciones en el [checkpoint](phase-11-checkpoint.md). La aprobación artística final depende de originales y derechos. La decisión de lanzamiento de Production permanece pendiente.\n

### Phase 13B Preview follow-up — 2026-12-18

The new dashboard/table code is now available in protected Preview: https://ridaos-qxsli4be6-projectmanagmentnotion-costacleans-projects.vercel.app/ (`dpl_4koPBehdDsaVXJmdnZNJPtitAJPK`, READY, Vercel authentication enabled). Browser inspection confirmed the demo disclosure, working React Aria dashboard tabs, and a semantic sortable table over five sample orders. These remain illustrative only. Existing 189-test/lint/build/audit evidence applies to the deployed code package; browser verification is new. No field or standardized lab performance claims are added. RC remains not ready pending the existing gates in the checkpoint.

### Phase 13B high-zoom responsive follow-up — 2026-12-18

Commit `e7bfb8406bcbb77bfe29740d218edd7c2bea043d` constrains the operations dashboard's mobile grid/flex panels and wraps long text, fixing the rendered overflow observed at Chrome's 200% zoom. The updated clean package passed the Vercel CLI dry-run (1,354 entries / 29,902,258 bytes / 145 ignored) and deployed with remote build to the existing protected Preview: [current Preview](https://ridaos-360lzxkpe-projectmanagmentnotion-costacleans-projects.vercel.app/) (`dpl_JDWwM362NpWCsiBCz5t77mQaaJAe`, READY, SSO protected). Chrome browser review at 320 CSS px confirmed the entire dashboard fits the viewport, document `scrollWidth` equals `clientWidth` (320), and React Aria tabs switch with mouse and ArrowRight. This validates the effective narrow reflow but is not a fresh native 200%-zoom capture. The existing authenticated Chrome tab is left on the updated dashboard.

Focused accessibility and performance follow-up: Axe 4.14.1 on the admin dashboard returned zero WCAG 2.0/2.1/2.2 A/AA violations, with 54 color-contrast nodes incomplete for manual review. A 242 CSS px viewport (narrower than the estimated width visible at 200% in the inspected Chrome window) showed `scrollWidth === clientWidth`; tabs still switched by ArrowRight, with no console errors. A warm-cache vehicle-route reload recorded 284.8 ms DOMContentLoaded, 398.9 ms load, and approximately 17.4 kB Resource Timing transfer across 56 entries. LCP remained unavailable; CLS entries and Long Task entries were zero, which does not certify standardized LCP/CLS/TBT. Playwright/Puppeteer/Lighthouse are absent locally, and npm registry DNS failed during the package audit request. Native zoom and remaining gradient/image contrast review are still open. Production and service state remain unchanged.

Static `dist` inventory for the same build: 531 files, including 8.95 MB JPG, 1.98 MB WebP, 1.35 MB JavaScript, 259 kB CSS and 62 kB WOFF2 (raw bytes; not route transfer). The lazy-loaded dashboard bundle is 117,020 B / 34,240 B gzip. Do not equate complete package weight with a user's first-view transfer.

### 2026-12-18 — direct archived Preview follow-up

A clean Vercel CLI archive deployment from local source commit `c4479643b889e9ff3cd8c694dc127eb04a435aba` is READY at https://ridaos-5xdmkpzcl-projectmanagmentnotion-costacleans-projects.vercel.app/ and protected by Vercel Authentication (unauthenticated HTTP redirects to SSO). The distribution manifest included 1,356 files / 29,903,504 bytes, the 24 approved vehicle WebPs and six required nested Supabase client modules; it excluded root Supabase migrations and environment/credential files. The first remote build failure exposed an overbroad ignore pattern; anchoring the rule to `/supabase/` fixed the package and the retry built successfully. No push, promotion, production change or remote environment change occurred. DTI variables remain scoped to an unrelated existing branch, so this source-less Preview is not DTI-certified. Code tests/build evidence (189 tests, lint, TypeScript/build, diff check) is inherited from the verified source commit; browser review covered Home, vans and DTI. RC remains NO-GO for DTI QA binding/certification, manual contrast, native 200% zoom, and standardized fresh LCP/CLS/TBT. No new transferable DDF lesson emerged; this was project-specific Vercel ignore-pattern behavior, already covered by deployment isolation and manifest review practices.

### Phase 13B focused interaction check — 2026-12-18

The newest protected Preview was checked in authenticated Chrome: the React Aria dashboard tabs changed active panels using `ArrowRight`, and the TanStack-backed semantic orders table sorted its five simulation rows when `PEDIDO` was activated. The panel clearly identifies demo data. This is a focused interaction check; real browser zoom, screen-reader operation, complex-surface contrast and full keyboard certification remain open. No real operational data was connected.
