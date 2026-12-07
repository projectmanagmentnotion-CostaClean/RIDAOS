# RIDAOS Phase 05C + 06A — Visual, route and release-readiness QA

Updated: 2026-12-07 (06B + 07A continuation)
Project: `RIDAOS`, branch `feat/ridaos-cinematic-commerce-phase-01`  
Local URL: `http://127.0.0.1:5175/`  
Figma reference: [RIDAOS — Industrial Cinema](https://www.figma.com/design/SLWZmkktoyKNJZ0mQ175wA)

## Result

The frontend is a **local review candidate**, not a Release Candidate. The public route families exist, the DTI-only publication rule is still in place, and the DTI path has meaningful automated coverage. Contact, quote submission, non-DTI commerce, media rights, full cinematic motion, accessibility certification and field performance remain open. No production service was changed or contacted.

## Authoritative continuation result — Phase 06B + 07A, 2026-12-07

Use the [Phase 06B + 07A closeout](phase-06b-07a-closeout.md) as the current status. Chromium/CDP on compiled `dist` produced **154 full-page screenshots** across 22 route families at 320/375/390/768/1024/1440/1920 CSS px. It measured zero horizontal overflows, H1 boundary failures, missing H1s, unlabeled controls (including associated HTML labels), console errors, exceptions, failed local requests, or local HTTP errors. The keyboard skip link and focus outlines were observed; mobile navigation opened, closed with Escape, and restored focus. Reduced-motion matched across all matrix cases. All 16 van selections and local quote invalid/success states passed; no order, upload, or quote submission occurred.

Evidence: `qa-artifacts/phase-07a-2026-12-07T10-43-22-537Z/report.json` and the 154 JPEGs beside it. Local lab: 22-route mean LCP ~446 ms, maximum ~596 ms; CLS mean 0, maximum 0.0125; Long-Task TBT proxy 0 ms. These are isolated loopback measurements on provisional assets, not Lighthouse or field data. Native Chrome zoom at 200% passed manually on Home after fixing sub-320px min-width (DPR 2; 317px inner width; 309px document width; no horizontal overflow). Other routes remain unverified at actual 200% zoom. Full contrast/assistive-technology certification, Lighthouse, and current-branch remote DTI E2E remain unverified. Preview port 5188 is running; production remains untouched.

## Phase 06B — React loop resolved and live QA

- Reproduced `Maximum update depth exceeded` by opening the pegatinas product page. Its `ProductConfiguratorSection` created `onStateChange` and `validationContext` inline; `ArtworkUploadFlow` notified the parent in an effect, the parent updated its artwork state, and the next render recreated the callback and context. This retriggered the notification effect.
- Stabilized the state callback with `useCallback` and the validation context with `useMemo`. Added two source-level regression tests to prevent restoring either unstable prop.
- Live browser evidence before the fix: the pegatinas configurator mounted and emitted new React depth errors. After the fix, the same page rendered the full upload/configurator with no new depth errors. A clean browser session then traversed 22 page families and a 16-route repeat cycle without console errors or warnings. The original Chrome tab retains buffered pre-fix messages; they are not new events.
- Local checks after the fix: **130/130 tests**, ESLint and TypeScript/Vite build all passed. Production-preview access was attempted, but the browser returned `ERR_CONNECTION_TIMED_OUT` on port 5176 and `ERR_CONNECTION_REFUSED` on port 5177. Vite printed ready URLs, but neither PowerShell TCP checks nor Chrome could reach the listeners. Stale Vite lock records referred to PIDs that were no longer running; bypassing those locks did not restore connectivity. Production-build browser metrics are not measured.

## Current DTI QA snapshot — read-only, 2026-12-07

- Supabase project `Ridaos DTI QA` is `ACTIVE_HEALTHY`, PostgreSQL 17. A read-only query confirms public publication flags remain `dti_only_mode=true` and `published_product_codes=["dti-innuro"]`.
- DTI payment, webhook, artwork, order, and acceptance Edge Functions are listed active. Direct aggregate reads of QA tables returned three test orders (two paid, one failed), three accepted/passed artwork versions, and four processed Stripe-event records. No IDs, contact fields, storage paths, secrets or individual customer rows were read. No SQL writes, payment requests, file uploads, email sends, or configuration changes were made.
- This confirms historical QA records remain present, but not the live status of objects in Stripe's TEST dashboard. There is no Stripe connector in the available tools. Existing DTI Performance Lab reports record a successful TEST PaymentIntent and signed webhook, upload/acceptance E2E, unique idempotency constraints, retry behavior, and payment-state tests. These are QA evidence at their recorded SHAs, not a re-certification of the current cinematic branch.
- Remaining DTI certification gaps: inspect Stripe TEST objects using the authorized Stripe dashboard/API; exercise the current branch's complete QA checkout against an isolated synthetic order; verify duplicate PaymentIntent and duplicate webhook replay in QA; confirm storage cleanup/recovery policy; and validate customer-facing confirmation from an authorized QA session. Do not use any existing QA order for another checkout or delete/alter the retained fixtures.

## Twenty-two page families

Statuses below distinguish code presence from acceptance. `Partial` means the page exists but has no end-to-end/owner sign-off or still has a disconnected commercial path. Responsive evidence is structural; visual and functional evidence are separate.

| Page family | Implementation | Visual QA | Responsive QA | Functional QA | Accessibility | Motion design | Definitive resources | Real blocker / next step |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Home | Implemented, partial | Desktop and mobile reviewed in local browser; screenshot files not retained | 22-route 1440 and 320 px sweep: no document/body horizontal overflow; earlier 7-width structural sweep recorded in 05B checkpoint | Navigation and primary links present; no external send tested | Partial manual review; no Axe/WCAG audit | Static editorial concept still; cinematic scroll sequence is not in the live route | Frame 001 is conceptual; approved project photography pending | Supply authorized hero/project photos and approve final art direction |
| Catalog | Implemented, partial | Route render and H1 checked | Same structural sweep | Links render; no purchase gate bypassed | Partial | No page-specific cinematic interaction verified | Product art is mostly CSS/SVG concepts; source assets pending | Confirm catalog scope and approved photography |
| DTI Innuro | Implemented, priority flow | Route and key claims checked against source; no paid submission | Same structural sweep | Existing rules covered by unit suite: €15/m VAT included, 1 m minimum, 55 cm, shipping/time cutoffs, file gates, adaptation rate | Automated form/payment-state tests plus partial manual review; not certified | Product depth storyboard is not fully implemented | Current code artwork/illustrations; final process photography pending | QA integrations/payment runtime remain gated; owner approves before candidate |
| Pegatinas | Implemented, partial | Route render checked | Same structural sweep | Catalog configuration remains gated by publication policy | Partial | Layer/finish cinematic specification is not fully implemented | Preview WebP paths are absent; concepts pending | Supply licensed product/finish images and confirm non-DTI product terms |
| Textil | Implemented, partial | Route render checked | Same structural sweep | Non-DTI purchase not enabled in DTI-only policy | Partial | Lookbook spec is not fully implemented | No authorized garment/editorial photography in current asset inventory | Confirm garments, method, sizes, claims and image rights |
| Rotulación de vehículos | Implemented, quote-first partial | Route and configurator reviewed in a mobile browser; unsupported location copy removed from primary surfaces | 22-route 1440/320 px structural sweep; current selector layout inspected in mobile view | 16 size × coverage pairs checked in the browser and unit suite; every quote link carried the matching service/size/coverage, and browser Back restored XL/Integral. WhatsApp only opens a recipient chooser | Keyboard-opened menu focus/escape/return verified; vehicle radio groups and selection status are labeled; complete assistive-tech review pending | SVG concept selector has no per-combination art; not a full cinematic vehicle experience | Concept illustration clearly labeled; all 16 approved assets missing | Confirm service/installation/scope/territory and provide 16 authorized vehicle assets |
| Wrapping | Implemented, partial | Local route and H1 checked | Same structural sweep | Quote-prefill route only; no send | Partial | Before/after transformation spec not implemented | CSS concept only; paired authorized photos pending | Confirm availability, surfaces, claims and materials |
| PPF | Implemented, partial | Current dist page inspected in Chrome; conceptual map and disclosure visible | Same structural sweep; current mobile-width hero observed | Zone selection updates local visual and quote-prefill only; no send | Partial; keyboard/AT audit incomplete | Conceptual front/side zone highlight implemented, with reduced-motion fallback; not a technical coverage map | CSS concept only; installer-approved zone map/photos pending | Confirm installer, approved zones, coverage/performance claims |
| Rotulación comercial | Implemented, partial | Local route and H1 checked | Same structural sweep | Quote-prefill only; no send | Partial | No installed-scene transformation verified | Conceptual art; real sign/location photos pending | Confirm scope, mounting and installation availability |
| Rótulos luminosos | Implemented, partial | Current dist page inspected in Chrome; conceptual day/night study and disclaimer visible | Same structural sweep; current mobile-width hero observed | Quote-first route only | Partial; keyboard/AT audit incomplete | CSS conceptual day/night ambience selector implemented, reduced-motion transitions disabled; no real installation claim | Concept art; matched authorized day/night assets pending | Confirm available sign types, electrical/installation scope |
| Lonas y cartelería | Implemented, partial | Local route and H1 checked | Same structural sweep | Quote-prefill only; no send | Partial | Format/comparison interaction not verified | CSS concepts; real substrates/finishes pending | Confirm formats, material and finishing options |
| Escaparates | Implemented, partial | Local route and H1 checked | Same structural sweep | Quote-prefill only; no send | Partial | Before/after storefront transition not implemented | CSS concepts; authorized matched photos pending | Confirm vinyl/service scope and install availability |
| Diseño gráfico | Implemented, partial | Local route and H1 checked | Same structural sweep | Quote-prefill only; no send | Partial | Editorial portfolio story is not complete | No authorized client case assets | Confirm billing, service scope and case permissions |
| Guía de archivos | Implemented, partial | Route and H1 checked | Same structural sweep | Static guidance; no production upload verified | Partial | No motion acceptance needed for core guide | Illustrations/concepts; DTI artwork rules are code-backed | Continue to validate copy against production rules |
| Solicitud de presupuesto | Implemented as local draft only | Local form and success state checked | Same structural sweep | Required project details error; valid local draft state; no contact data collected, no send, no persistence, no duplicate-send state | Error gets field-linked `aria-invalid`/`aria-describedby`; recheck after final build | No motion acceptance; static functionality | No customer assets stored | Official contact channel and authorized backend/WhatsApp number required |
| Carrito | Implemented, DTI path | Route checked | Same structural sweep | DTI cart totals, migration and VAT/shipping covered in tests | Partial manual review; automated rules exist | No required cinematic motion | Uses existing product/cart data | Verify only in authorized QA flow; no real checkout |
| Checkout | Implemented but publication/payment-gated | Route checked; no payment initiated | Same structural sweep | Checkout validation and payment result states covered by tests; no real payment | Automated state/accessibility tests plus partial review | No required cinematic motion | Existing DTI checkout assets | Production payment remains off and unapproved |
| Confirmación/seguimiento | Implemented, partial/demo route | Route render checked | Same structural sweep | State machine and order privacy tests pass; no real order queried | Automated status tests; visual review partial | Status changes are state-based, not a cinematic scene | No new image assets needed | Requires authorized synthetic QA order to validate live screen |
| Mi cuenta | Implemented, partial | Local route checked | Same structural sweep | Auth/data access not functionally certified | Partial | No motion acceptance | No image asset needed | Identity/production readiness is not approved |
| Pedidos y seguimiento | Implemented, partial | Route and demo order view checked | Same structural sweep | Core state mapping tests pass; no real data read | Partial plus unit tests | Progress UI is data-led; motion audit incomplete | No image asset needed | Validate against authorized synthetic QA records only |
| Contacto y recogida | Implemented, partial | 320 px screenshot review; point identified as pickup only | 320 and 1440 route checks: no document/body overflow | Confirmed address shown; Google iframe absent until opt-in/load; consent withdrawal resets loaded state in code. External map not requested during test | Checkbox/button label and focus need full keyboard/contrast audit | Deferred embed, no decorative motion required | Address text only; official listing/WhatsApp/reviews pending | Official email/phone/WhatsApp, customer visit policy, hours and authorized map destination |
| Ayuda / FAQ | Implemented, partial | Local route and H1 checked | Same structural sweep | Static FAQ route; no external submission | Partial; FAQ semantics checked structurally | Static disclosure controls | No assets required | Verify FAQ against approved commercial/production terms |

## Browser and responsive evidence

- Fresh local browser sweep on 2026-12-06 covered all 22 named page families at 1440 px and 320 px. At both widths every page had an H1 and the expected brand Open Graph image; route-specific titles are set on the public pages and were added to utility/account paths after the sweep (recheck those titles on final build). `documentElement.scrollWidth` and `body.scrollWidth` did not exceed `innerWidth`; H1 bounding boxes remained inside the viewport at 320 px.
- The preceding Phase 05B sweep measured 22 families × 7 widths (320, 375, 390, 768, 1024, 1440, 1920): 154 structural checks with no document/body horizontal overflow. It also checked the H1 boundary. This is a DOM measurement, not a visual sign-off for every page.
- At 320 px, the contact route fit within the viewport and map iframe was absent by default. Consent check/uncheck was exercised without loading Google's external iframe. Quote draft was exercised with synthetic text only; no personal information or file was used.
- The selected 1440 and 320 browser views were inspected live, but this browser bridge did not persist screenshot bytes as project files. Figma's rendered 44-screen comparison remains `NOT VERIFIED` (capture quota). No visual claim should be read as final design approval.
- No Playwright, Axe, Lighthouse or Web Vitals dependency is declared. A separately managed browser E2E suite was not run. WCAG 2.2 AA and 200% zoom across all routes remain unverified.

### Continued local browser pass — 2026-12-06

- The mobile navigation was opened with Enter from its trigger. Focus moved into the drawer, Tab reached the first primary action, and Escape closed the drawer and restored focus to the trigger. This is a focused keyboard check, not a complete WCAG keyboard audit.
- All 16 vehicle matrix options were selected in the live local browser. Each selection updated the selected-state value, URL, and matching quote URL. The XL/Integral quote draft showed the selected service and combination in its details text; browser Back restored the XL and Integral controls. No message was sent, and no contact data or file was entered.
- Empty local quote validation produced its required-details message. The draft remains explicitly local-only; this pass did not submit or persist it.
- Quote-only conversion copy now describes price, scope, timing and technical review as items confirmed in a proposal. On the vehicle route, “Rango orientativo” now reads “Propuesta guiada”; the old claims that a range or VAT-exclusive prices were visible no longer appeared. Catalog range values were not edited; DTI overrides remain separate.
- Browser screenshots were viewed live but the available bridge still provides no approved local screenshot export. The current review image is therefore not included as a file artifact.

## Commerce and policy

- The DTI-only publication policy was not modified in this work. The complete automated suite includes fail-closed public/QA policy checks and confirms that other catalog/service routes remain gated.
- Existing DTI price/rules, adaptation approval, file validation, cart, order privacy, payment-state logic, and QA edge-function protections are covered by the current unit/static tests. No real payment, customer record, file upload, outbound message, production Stripe, remote Supabase, or external map request was made.
- Vehicle selection persists in the URL, transfers to the local draft, and restores on browser back. The WhatsApp action is opt-in and opens a recipient chooser; no message was sent.
- General quote/contact is not commercially connected. The draft validates project details in page memory only, makes no contact fields available, and shows a local-only confirmation. A real destination and owner-approved contact channel are required before collection or send.

## SEO

- Every inspected route now uses an existing local brand mark for Open Graph; the previous `/assets/seo/*.jpg` paths did not exist.
- New service/help pages have specific titles/descriptions; utility/account paths have distinct route titles, and quote/cart/checkout/account are `noindex,nofollow`. The final browser pass rechecked cart, checkout, account, order-list and order-detail titles/robots. Public sitemap uses the currently mapped, indexable canonical paths and leaves out quote, cart, checkout, account, legacy portfolio and DTI-incompatible paths on the DTI-only host.
- JSON-LD now emits basic Organization/Breadcrumb/FAQ data; it no longer marks inventory as `InStock`, publishes placeholder phone/email/location, or exposes inferred service ranges/coverage. Product Offer price is limited to the DTI entry.
- The architecture remains a hash-routed SPA with client-side metadata. Direct rewrite paths and client-rendered SEO are less robust than server-rendered route metadata. A larger routing/SSR migration is out of this phase and needs an owner decision.
- Existing unverified city/installation claims were removed from the van hero/SEO/FAQ copy, the DTI production claim, and the rotulación catalog tag. Public “popular local services” cards are suppressed in the catalog/product pages. A final browser search confirmed no Barcelona/Blanes/Girona/Costa Brava mentions on the catalog or van product page. Address references remain only on pickup/order surfaces. Legacy locality keyword maps remain as internal search-planning data and must not be re-exposed until the owner confirms the actual territory.

## Performance and motion evidence

- No field LCP/INP/CLS collector exists. Therefore, field Core Web Vitals and the 75th-percentile goals are **not measured**.
- Full Lighthouse/Web Vitals lab runs were not available. The only previous local timing was dev-server first meaningful paint (~527 ms) and DOMContentLoaded (~147 ms) from one unthrottled run; it is not a repeatable, route-level performance result and does not prove LCP, INP or CLS.
- A browser CDP sample on 2026-12-06 reported NavigationStart→DOMContentLoaded **137 ms** and NavigationStart→FirstMeaningfulPaint **275 ms** for the local document load. It was one unthrottled dev-server sample and not route-specific. CDP did not expose LCP in this check; no INP or CLS result was produced. Do not compare it as a stable baseline to the earlier 147/527 ms sample.
- The 300-frame JPEG sequence is 1920×1080 and 7,355,399 bytes total; only frame 001 is referenced by the current Home hero. The full sequence is not loaded by the current Home route. Do not equate its existence or GSAP/Lenis dependencies with completed cinematic experiences.
- Two browser console error entries reading “Maximum update depth exceeded” were buffered with timestamps **12:36:21Z** and **12:36:23Z** from the dev client. They predate the final local route/form pass at ~12:44Z; no newer warning/error entry was captured during that pass. They were not reproduced there, but should be revisited if they recur.
- Vehicle selector's CSS/SVG interaction is conceptual and labeled. Full before/after, lookbook, day/night, PPF zone, and print-layer experiences specified earlier are not implemented/verified as full cinematic experiences. Reduced motion was checked on representative pages earlier; a full route/state motion audit remains open.

## Incidents and priorities

| Priority | Issue | Current disposition |
| --- | --- | --- |
| P1 | General quote/contact has no authorized submission target; accurate local draft only | Owner decision required before collection or outbound transmission |
| P1 | Real product/service imagery and the 16 van pair assets are missing or not permission-verified | Concept art is labeled; asset manifest below specifies the required set |
| P1 | Service geography, installation and product-specific scope still need source confirmation | Unverified locality cards/copy removed from public catalog/product surfaces; internal keyword maps remain dormant until owner confirms the actual territory |
| P1 | Full visual, keyboard/assistive tech, WCAG 2.2 AA, 200% zoom, lab and E2E acceptance are incomplete | Keep release candidate gate open |
| P2 | SPA hash routing produces client-side SEO metadata | Direct path rewrites work locally; assess SSR/prerender only as a separate architecture decision |
| P2 | Only a single hero frame currently used from the 300-frame sequence; media has no responsive variants/format compression | Retain static load; optimize/swap after authorized art assets are supplied |
| P2 | No persisted screenshot set for this pass | Browser images were inspected live; save captures in next review workflow if the approved tool can export them |

## Repository and verification

The project had substantial pre-existing dirty and untracked work on this branch. The scoped website source, tests and Phase 05C/06A documents were committed locally after reviewing the staged path list. Existing untracked skills, framework notes, QA scripts/backups and earlier phase documents were left untouched. No push, merge or deployment occurred.

Latest commands on 2026-12-07 after the artwork-loop fix and documentation updates: `npm test -- --test-reporter=dot` passed **130/130**; `npm run lint` passed; `npm run build -- --logLevel error` (includes `tsc -b`) passed; `git diff --check` passed. The suite does not contain browser-based E2E cases. Browser access to the production preview remains blocked as described above.

## Phase 06B + 07A continuation — rendered preview, motion and remaining gates

- The initially unreachable production build is now served by Vite Preview on `127.0.0.1:5188`. Chrome opened the built app and showed Home, DTI, vans, PPF and neons. DTI's 681–760 px hero breakpoint now stacks the copy and visual; the earlier cramped composition is no longer present in the screenshot.
- PPF uses a labeled conceptual selector; the active front/side area changes with the selected zone. Neon offers explicit day/night ambience states. These are local visual studies, not validated film coverage, sign materials or installations. Their transitions honor reduced motion.
- Active GSAP reveal durations now cap at 0.6 seconds (inside the 620 ms handoff ceiling). Home still uses a static conceptual image; image-driven Home sequences, DTI surface texture, vehicle crossfades, and wrapping paired-image comparison need authorized source assets. Vehicle selection still uses a generic conceptual SVG across all 16 combinations.
- First-viewport screenshots of all 22 named page families have now been reviewed from the current `dist` build at the same narrow browser width (~703 px); each route resolved to its content heading. This closes the missing same-width first-view render sample, but it does not certify full-page composition or desktop/320 px screenshots. The previous 22 × 7 route/viewport DOM sweep and clean-context browser traversal remain separate structural/navigation evidence. Figma Starter screenshot quota is exhausted.
- Current `dist` build checks at that checkpoint: 133/133 unit tests, ESLint, TypeScript/Vite build passed; the Phase 07A final run later passed 134/134. The local browser tabs for Home, DTI, vans, PPF and neons are left open. The browser bridge did not establish actual 200% zoom, collect console/network entries, or expose a repeatable lab runner. Playwright/Axe/Lighthouse are absent from project dependencies and were not installed.
- The closeout details, asset priorities and the seven unresolved owner actions are consolidated in [Phase 06B + 07A closeout](phase-06b-07a-closeout.md). The pickup address and DTI adaptation rate are already confirmed; only customer visits/hours/map and rate applicability beyond DTI remain open.

## Owner questions required for the release gate

1. What are the official email, phone and WhatsApp number, and what is the authorized endpoint/provider and privacy notice for quote/contact submissions?
2. Is Aragó 423 still pickup-only, may customers visit, and what exact hours/directions can be published? Is a specific Google Maps listing/embed approved?
3. Which vehicle, wrap, PPF, commercial signage, storefront and installation services are actually offered, and in what territories? Which vehicle/installer terminology is approved?
4. Can the owner supply the 16 authorized vehicle size/coverage views and the approved DTI, sticker, apparel, signage and graphic-design photography, including publication rights/source credits?
5. What are the approved non-DTI prices, terms, production times and launch gates? Should those routes remain non-purchasable until confirmed?
6. What authenticated source and display permission can be used for reviews, if any?
7. Is the €35/hour + VAT graphic-adaptation/design rule applicable to general graphic-design projects or only DTI adaptation, and what approval process should the site describe?

