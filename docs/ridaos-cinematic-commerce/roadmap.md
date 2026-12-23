# Master roadmap

## Resume update — Phase 13Q current Preview and connector reachability · 2026-12-22

Read-only checks confirmed that Vercel has no environment variables scoped to `feat/ridaos-phase-12b-automotive-carousel`; the latest deployment listed for that branch is READY at commit `9338ea8037d45aef53ee50a832030edb083a2f15`, so the two newer local CMS commits are not in Preview. General Vercel env inventory shows only entries scoped to other branches; no values were decrypted. Supabase MCP accounts list the user's personal org and SARIBA, but not the Ridaos Web QA project shown in the authenticated browser. Brevo's authenticated API-key page shows the current Ridaos QA key as deactivated. These checks do not modify any remote service. Next remote gates: owner handoff for a replacement Brevo credential and an authorized route to apply/verify the QA-only CMS migration and configure the exact protected Preview branch.

## Resume update — Phase 13P CMS repository status accuracy · 2026-12-22

The CMS status panel now matches the active mode: shared QA names the Supabase Web QA repository and states that publication is confined to QA; local mode says remote synchronization is inactive. Added a focused regression assertion. Verification: full suite 255/255 PASS, lint PASS, TypeScript/Vite build PASS (1,964 modules), diff check PASS. No Preview environment values or remote services changed.

## Resume update — Phase 13O shared CMS conflict protection · 2026-12-22

Shared CMS writes now use optimistic concurrency: updates are conditional on the `updated_at` version loaded by the editor, and first saves use a non-upsert insert so a concurrent creation cannot be silently replaced. Save, publish, reset, restore and import paths carry the expected version. A stale write returns a safe conflict; the editor reloads the remote baseline while retaining the user's local draft for review. Verification: full suite 254/254 PASS, lint PASS, TypeScript/Vite build PASS (1,964 modules), diff check PASS. This is local implementation evidence only; Preview variables, live Supabase permissions and two-editor network behavior remain unverified. No remote service or Production setting changed.

## Resume update — Phase 13G Control Center status correction · 2026-12-22

The Web Control Center now reflects the verified QA state: the separate Free project and base schema are applied, while Preview branch configuration and the additive FK-index migration remain pending. The CMS shared adapter and customer profile/order-reference screen exist behind the explicit shared-QA mode; they are not live in Preview and no customer account has been provisioned. General ecommerce checkout and Brevo delivery remain incomplete. Verification after this copy-only correction: `npm test` 250/250 PASS, `npm run lint` PASS, `npm run build` (TypeScript + Vite, 1,962 modules) PASS, `git diff --check` PASS. No remote changes or deployment were made. Current source commit before this correction: `9c29c5216635b113c3306f01156bfe0b77297caf`.

## Resume update — Phase 13H customer-area route separation · 2026-12-22

When shared Web QA mode is enabled, the customer page now shows only its QA account/profile and linked-order-reference experience; the separate legacy DTI guest tracker stays available when shared mode is off. This prevents a second DTI-only empty-state from appearing under the QA account. Verification: full suite 250/250 PASS, lint PASS, TypeScript/Vite build PASS (1,962 modules), and diff check PASS. Still no Preview configuration or live account test; no remote service or Production setting changed.

## Resume update — Phase 13I customer QA sign-in recovery · 2026-12-22

An account with a non-customer role now receives the same role-denial explanation and can retry the sign-in form without a page reload. No self-registration or password recovery was added because account creation and delivery policy are still unconfigured. Full suite 250/250 PASS; lint, TypeScript/Vite build (1,962 modules) and diff check PASS. No Preview deployment or remote change.

## Resume update — Phase 13J runtime role-claim coverage · 2026-12-22

Moved Web QA role resolution into a pure helper and added direct tests for customer/admin claims, precedence, unknown roles, malformed arrays/maps and missing metadata. The auth repository passes only Supabase's `app_metadata` value into this helper; no user-controlled metadata path is present. Verification: full suite 251/251 PASS; lint and TypeScript/Vite build (1,963 modules) PASS; diff check PASS. Preview and remote project state remain unchanged.

## Resume update — Phase 13K Web QA host guard · 2026-12-22

Shared CMS mode now requires both the explicit `VITE_RIDAOS_CMS_MODE=shared` setting and an exact allowed host: the stable protected Ridaos Preview alias or localhost/127.0.0.1. A Production/custom domain or any other Vercel alias stays in local mode even if the setting is accidentally copied. Verification: full suite 252/252 PASS; lint and TypeScript/Vite build (1,964 modules) PASS; diff check PASS. No environment variable or remote deployment was changed.

## Resume update — Phase 13L Web QA request boundary · 2026-12-22

The shared QA REST/Auth client now repeats the exact-host check before every request, not just when resolving the application mode. This prevents a future caller outside the CMS from reaching the isolated QA project on a public or unrelated host. Verification: full suite 252/252 PASS; lint and TypeScript/Vite build (1,964 modules) PASS; diff check PASS. No Preview or database change.

## Resume update — Phase 13M quote-state disclosure · 2026-12-22

The Web Control Center no longer describes the general quote path as an active intake flow. It now says non-DTI quotes remain browser-local drafts that are neither persisted nor sent, while direct purchase remains DTI-only. The dashboard links to the draft form. Verification: full suite 252/252 PASS; lint, TypeScript/Vite build (1,964 modules) and diff check PASS. No service state changed.

## Resume update — Phase 13N configuration-aware Control Center · 2026-12-22

The dashboard derives its QA, CMS and customer-area badges from the actual gated `runtimeConfig.cmsMode` and `isWebQaConfigured()` values. It distinguishes missing Preview configuration from configured variables and still calls out unverified RLS/publication and absent test users; it does not claim that a network session has passed. Verification: full suite 253/253 PASS; lint, TypeScript/Vite build (1,964 modules) and diff check PASS. No Preview environment values or remote services changed.

## Resume update — Phase 13E actual QA state · 2026-12-22

The separate Free organization and `Ridaos Web QA` project are healthy in Paris (`eu-west-3`, ref `hwkkuhsbizcqsakxahyk`). The minimal schema was applied through the authenticated SQL Editor. Catalog verification found five RLS-enabled tables, 16 policies, three `SECURITY INVOKER` helper functions and two active content audit triggers. Supabase Advisor's overlapping SELECT policies and public execution of `rls_auto_enable()` were corrected; these findings disappeared. Five foreign-key indexes are included in the local schema file but remain unapplied because Supabase MCP migration calls for the new org returned permission denied. Do not claim advisor/index clearance until those indexes are applied and rechecked.

The schema remains isolated from DTI and the existing business system: it contains editorial catalog metadata and owner-scoped references only. The DTI projects, Production, `main`, DNS, Stripe LIVE and Brevo were unchanged. Brevo remains blocked because the only observed Preview key is deactivated; no new credential or email was used.

## Resume update — Phase 13F shared CMS bridge · 2026-12-22

The local application now has a dormant shared CMS path: a PostgREST/Auth client pinned to the dedicated Web QA project, password sign-in with session refresh, session-scoped token storage, `app_metadata`-only editor/admin gating, shared revision reads and draft saves, plus public-page hydration filtered to `status=published`. Administrators can publish from the CMS UI; editors can only save drafts. `VITE_RIDAOS_CMS_MODE` defaults to `local`, so this code does not change current Preview behavior. The QA host is hard-pinned; the client has no service-role key path. Full suite: 249/249 PASS; focused Web QA tests: 12/12 PASS; lint and TypeScript/Vite build pass.

This is not yet a live shared CMS: the protected Preview has not received the exact project URL/anon key/mode variables, no QA editor/admin user is provisioned, and remote policy/index migration `supabase/migrations/20261222_web_qa_cms_permissions_and_fk_indexes.sql` is unapplied because Supabase MCP denies migration access. Use that migration only on Ridaos Web QA; it lets editors turn a published record into a draft while preserving admin-only publication and adds the FK indexes. A QA-only publish action exists for an `admin` claim, but has not been exercised against an authenticated Preview. No deployment, Production/main/DNS/Stripe/Brevo change occurred.

## Resume update — Phase 13G customer area foundation · 2026-12-22

In shared QA mode, `MiCuenta` now offers password sign-in for an authenticated `customer` claim, owner-scoped profile read/create/update, and a view of already-linked DTI order references. The client cannot create order links and does not display order state, price or artwork; those remain in the DTI source system. The existing DTI guest-access journey remains in place. Focused CMS/customer QA: 13/13, lint and TypeScript/Vite build pass; no live customer account was provisioned or exercised. General catalog checkout/payment, customer self-registration/recovery, production-grade account service, and Preview environment setup remain incomplete.

## Resume update — Phase 13E: dedicated Web QA and minimal schema draft · 2026-12-22

Created a separate Supabase Free organization named **Ridaos Web QA** and project of the same name. The authenticated dashboard shows the project `Healthy`, Nano compute, and the West EU (Paris) region. Project creation used the Free plan; API access remains enabled, automatic grants for new public tables are disabled, and RLS-on-new-tables is enabled. Ridaos DTI QA/Production and the SARIBA organization were not used or changed. The new project was verified in the dashboard; the Supabase connector currently returns a permission error for `get_project` on this separately created organization, so migrations, SQL execution and advisors cannot yet be run through that connector.

Added `supabase/schema/004_web_qa_shared_cms_customer_access.sql` as a **local review draft only**. It defines minimal customer profiles, shared CMS documents and append-only revisions, editorial catalog metadata without pricing/inventory, and user-scoped pointers to existing DTI orders. It does not create a second order/payment/ERP system. Every table has RLS and explicit grants; customer/profile access is owner-scoped; staff roles are read from trusted JWT `app_metadata`; editors can keep drafts while only admins can publish/delete. Static regression tests cover these boundaries, but they do not prove PostgreSQL execution or live RLS behavior.

The Web Control Center now reports the dedicated Free QA project as provisioned while clearly stating that content persistence, Auth and the customer area are not connected. The CMS editor remains browser-local until the project schema and Auth/RLS are validated and an authenticated Preview connection is configured. **Not yet done:** remote schema application, advisor checks, Auth delivery configuration, shared CMS adapter, order-identity proof, generalized checkout, or Brevo key rotation. The authenticated Brevo page shows the existing Ridaos Preview key is deactivated and restricted; no credential was generated or exposed. Do not retry the sandbox with that key. No email was sent. No Production, `main`, DNS, Stripe LIVE or DTI database was modified.

## Resume update — CMS navigation fallback and current Preview · 2026-12-22

The generic Contenidos link now stays current for CMS zones that have no dedicated sidebar destination, including `CATALOG_FILTERS`; matching Products, Services and SEO destinations retain precedence. Local source trace: `0589d5d`; equivalent branch commits: `3b37dd58367f43d79b8c2d1e1a24afa6f340ec78` and `73cd96f151852b516197ab33ecd71b175ed8d004`. Full suite 237/237, lint, TypeScript/Vite build (1,959 modules), and diff check passed. The protected stable alias currently targets READY deployment `dpl_BrM4c6DVsRFvyvmrr5JtHETqYUqp` from branch `feat/ridaos-cinematic-commerce-phase-01`; authenticated browser review at `#/admin/content?zone=CATALOG_FILTERS` showed Contenidos as the current navigation item. Vercel project read-only settings show `live=false` and SSO enabled for all non-custom domains. The general Preview rows for `QUOTE_EMAIL_API_KEY` and `QUOTE_EMAIL_API_KEY_MCP` remain removed; branch-scoped rows are preserved. No Brevo probe was repeated after the prior 401. Phase 13 remains open and RC NO-GO: shared CMS persistence/publication, general checkout and customer accounts/auth/RLS are still incomplete. No Production, `main`, DNS, Stripe, Supabase or Brevo changes.

## Resume update — Include the guarded Brevo QA route · 2026-12-22

Removed the `.vercelignore` exclusion for `api/qa/`, which had removed the already-authorized no-delivery probe from new deployment archives. The probe still requires `VERCEL_ENV=preview`, exact Git branch and exact stable Preview host; POST also requires exact same-origin and the fixed QA acknowledgment, and the shared adapter remains hardwired to Brevo drop mode with a `.invalid` recipient. Added a regression proving that a deployment with no authorized branch returns 404; the archive config test now asserts the probe is not excluded. Verification: full suite 237/237 PASS, lint PASS, TypeScript/Vite build PASS (1,959 modules), and `git diff --check` PASS. No deployment or external request was made. Existing Preview still lacks this source change and remains 404; a branch-bound deployment is still required. No Production or external system change.

## Resume update — Admin section navigation · 2026-12-22

Fixed the Web Control Center navigation state for CMS destinations sharing one route. Products, Services and SEO now match their explicit `zone` query parameter; the generic Content link is not marked current while a specific zone is selected. Added regression coverage for all three zones, mismatches, the unfiltered editor and a service zone with an additional search parameter. Verification: full suite 237/237 PASS, lint PASS, TypeScript/Vite build PASS (1,959 modules), and `git diff --check` PASS. A local render check was blocked: the browser timed out at `127.0.0.1:5188` and the local HTTP check did not receive a response. The protected hosted Preview was not redeployed; this source branch differs from the secret-bound branch, so the latest code is not yet rendered there. No Production or external system change.

## Resume update — Phase 13 scope and Preview secret isolation · 2026-12-22

Phase 13 implementation status was rechecked against the owner's full Phase 13 brief. Phase 13B currently has a truthful shell, route grouping, functional local editors, filters and sample operations; the Content Studio remains browser-local. CMS publication, general ecommerce checkout, customer accounts and server-enforced roles/RLS are not complete. Existing DTI safeguards and prior DTI QA evidence remain scoped to DTI and do not certify the current Preview. Local code work must keep sample data labelled and must not extend DTI QA into a general backend.

Following the owner's approval, only the two project-level Preview-wide rows `QUOTE_EMAIL_API_KEY` and `QUOTE_EMAIL_API_KEY_MCP` were removed in Vercel. The Vercel Environment Variables page was reloaded and shows no general row for either name; branch-scoped entries, including the Ridaos Phase 13 branch entries and the separate DTI candidate branch entries, remain. No values were revealed, edited, copied or redeployed. The QA probe still returns 404 on the current archive deployment because its source branch is absent and `/api/qa/` is excluded; do not weaken its source guard. No email was sent. Production, `main`, DNS, Stripe, Supabase and Brevo were not changed.

Release remains NO-GO. To resume safely: use a branch-bound protected Preview with the existing QA probe included; have the owner rotate the branch-scoped transactional key through Vercel without sharing it in chat; resolve approved privacy/consent and provider readiness; and establish a separately authorized general QA/Auth/RLS boundary before any shared CMS, accounts or non-DTI commerce integration. No new development-framework lesson is proposed from this check; local retrospective records the scope and secret-isolation evidence.

## Resume update — Brevo Preview scope and QA route · 2026-12-22

Earlier read-only Vercel inventory showed Preview-wide rows for both names in addition to branch-scoped entries. This snapshot was superseded by the 2026-12-22 authorized removal recorded above. The branch metadata comments then showed 22/12/2026 expiry; the previous sandbox probe returned provider HTTP 401 and no credential value was read. The archive has no Git branch binding, and `.vercelignore` excludes `api/qa/`; an authenticated GET to the stable alias's Brevo probe returned 404. No sandbox request or email was made. Phase 13 remains open and RC NO-GO.

## Resume update — catalog category draft preview · 2026-12-21

The existing local CMS category drafts now feed the matching storefront family cards: an unambiguous category label may update the card title and its description updates the mapped family descriptions. Shared categories such as Papelería retain the distinct Tarjetas/Flyers titles. Only editorial label/description are applied; family routes, imagery, commercial behavior and product data remain app-owned. Verification: 236/236 tests, lint, TypeScript/Vite build (1,959 modules) and `git diff --check` PASS. Protected Preview deployment `dpl_8oCJz5iY5Uam8Qpxn8iw7BB2m9K3` is READY at [Ridaos stable private Preview](https://ridaos-git-f-5942cd-projectmanagmentnotion-costacleans-projects.vercel.app/), with Vercel Authentication. The existing stable Preview alias now points to this deployment. Authenticated browser QA on that exact alias edited a synthetic local DTI category, saw the new title and description in the public family card with its original route, and confirmed the distinct Cards/Flyers titles. The CMS document was reset to base, local preview disabled, and the override count returned to zero. A screenshot review was completed in a narrow mobile viewport; this is a focused category rendering check, not full responsive acceptance. Archive dry-run excluded `.env.local`, `.git`, tests, browser profiles and the QA Brevo probe. Phase 13 remains open; RC remains NO-GO. Production, `main`, DNS, payment provider, customer data, environment variables and secrets were not changed.

## Resume update — Services and route SEO drafts · 2026-12-21

The local Services editor covers six service pages. The SEO editor exposes six fixed routes and title/description only; route IDs, canonicals, indexability, OG image and structured data remain application-owned. On the deployed protected Preview, a local Wrapping title/description draft rendered on its route with `cmsPreview=1`, retained the canonical, and was reset to base; a follow-up deployment confirmed the 70-character title and 180-character description limits on all 12 inputs. Source commit `9c301fcacc9f77e84257270a3b979e9da9928f86` passed 233/233 tests, lint and TypeScript/Vite build and is deployed in protected Preview `dpl_CzstVBqytorYoR5YnnDqADERvb4x`. The authorized fixed-payload Brevo sandbox probe on the stable QA alias returned provider HTTP 401; no email was delivered. Only `QUOTE_EMAIL_API_KEY` needs owner replacement before one retry; the MCP key remains separate. Shared CMS/Auth/RLS, media library, connected analytics, general ecommerce/accounts and approved quote intake remain incomplete. DTI QA stays separate, RC remains NO-GO, and Production, `main`, DNS and remote settings are unchanged.

## Resume update — catalog product editor mobile reachability · 2026-12-21

The product catalog table keeps its edit-action column visible at the edge of its horizontal scroll region on narrow screens, and each Editar control has a product-specific accessible name. Local verification: 224/224 tests, lint and TypeScript/Vite build (1,952 modules) passed; after the CSS-only container-width correction, build and lint passed again. Protected Preview `dpl_2Pzx8je2pPw3s2yvfTp2yRc9AhT2` is READY at [Ridaos Phase 13 CMS Preview](https://ridaos-8nv9as1nh-projectmanagmentnotion-costacleans-projects.vercel.app/), with Vercel Authentication and `productionUrl=null`. At a 497 px viewport, the table region measured 429 px and the sticky action cell ended at x=463 px. The product editor opened from its action button, and the page had no horizontal overflow. Live search from page 3 reset pagination correctly to page 1 and returned one matching DTI product; clearing restored all 24 products. No draft was edited. Source commit `5bfb760`; see the [checkpoint](phase-13b-13c-checkpoint-2026-12-20.md). Phase 13 remains open and RC remains NO-GO. Production, `main`, DNS and remote integrations are unchanged.

## Resume update — CMS local draft preview repair · 2026-12-21

The saved local CMS draft was not reaching the catalog preview because the current editor writes storage schema v2 while the preview reader accepted only v1. The reader now accepts both versions and rejects unknown source paths. Protected Preview `dpl_Bq2SVnxvTNE9hu718HYVSUDo25Yz` is READY at [Ridaos Phase 13 CMS Preview](https://ridaos-4ypipjxm6-projectmanagmentnotion-costacleans-projects.vercel.app/), Vercel Authentication enabled and `productionUrl=null`. On the deployed Preview, a temporary product name saved in the CMS appeared on the catalog page with `cmsPreview=1`; the local document was then reset and the preview flag disabled, returning the override count to zero. Verification: 227/227 tests, lint, TypeScript/Vite build and diff check PASS. Source commit `b89d33a`. This verifies browser-local draft preview only; shared multi-user persistence, server roles and authenticated publication remain open. No Production or `main` change.

## Resume update — product CMS section scoping · 2026-12-21

The product detail editor now projects only the selected editorial section across product families and merges draft edits back without changing sibling fields. Product FAQ, final CTA and configurator zones resolve to the product experience document instead of earlier overlapping FAQ, banner or pricing documents. `PRODUCT_SPECS` remains outside this editorial document because its visible values come from catalog and option definitions. Local backup import now validates size, dates, duplicate paths and unknown document paths before replacing browser-local overrides. The Control Center mobile sidebar closes on Escape and returns keyboard focus to its trigger. Current local verification: 221/221 tests, lint, TypeScript/Vite build and diff check PASS. Latest protected Preview is `dpl_3fwUWRmvq7bALzhRgjuNCr2sRn29`, READY at [Ridaos Phase 13 Web Control Center](https://ridaos-g5ebh4rxh-projectmanagmentnotion-costacleans-projects.vercel.app/), with `productionUrl=null` and Vercel Authentication. At 390×844, authenticated Chrome verified menu open/close/focus and no horizontal overflow. Production, `main`, DNS and remote integrations were untouched.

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

Three fresh unthrottled Chromium runs per route/viewport (Home, DTI, vans, Admin…55085 tokens truncated…idth: auto;
  margin-top: 3px;
  accent-color: #18d8df;
}

.dti-staff-events {
  padding-top: 10px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  color: rgba(245, 241, 235, 0.84);
}

.dti-staff-events ol {
  display: grid;
  gap: 10px;
  padding-left: 20px;
}

.dti-staff-events li {
  display: grid;
  gap: 3px;
}

.dti-staff-events li span,
.dti-staff-events li small,
.dti-staff-muted {
  color: rgba(245, 241, 235, 0.66);
}

.dti-staff-buttons .action-button,
.dti-staff-artwork .action-button,
.dti-staff-artwork .action-link-button {
  max-width: 100%;
  white-space: normal;
  overflow-wrap: anywhere;
}

@media (max-width: 640px) {
  .dti-staff-order {
    padding: 13px;
  }

  .dti-staff-order__head {
    align-items: flex-start;
  }

  .dti-staff-buttons,
  .dti-staff-buttons .action-button,
  .dti-staff-artwork .action-button,
  .dti-staff-artwork .action-link-button {
    width: 100%;
  }

  .dti-staff-toolbar {
    align-items: flex-start;
  }
}

.dti-help-faq {
  display: grid;
  gap: 10px;
  padding: clamp(14px, 3vw, 22px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 24px;
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.065), rgba(255, 255, 255, 0.018));
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
}

.dti-help-faq__item {
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  background: rgba(8, 10, 11, 0.56);
}

.dti-help-faq__item summary {
  display: flex;
  min-height: 56px;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 15px 18px;
  color: var(--ridaos-soft-white);
  font-weight: 700;
  line-height: 1.35;
  cursor: pointer;
  list-style: none;
}

.dti-help-faq__item summary::-webkit-details-marker {
  display: none;
}

.dti-help-faq__item summary::after {
  content: '+';
  flex: 0 0 auto;
  color: var(--ridaos-neon-green);
  font-size: 1.4rem;
  line-height: 1;
}

.dti-help-faq__item[open] {
  border-color: rgba(217, 255, 0, 0.3);
}

.dti-help-faq__item[open] summary::after {
  content: '−';
}

.dti-help-faq__item summary:focus-visible {
  outline: 2px solid var(--ridaos-cyan);
  outline-offset: -3px;
}

.dti-help-faq__item > p {
  margin: 0;
  padding: 0 18px 18px;
  color: rgba(244, 244, 241, 0.76);
  line-height: 1.65;
}

@media (max-width: 640px) {
  .dti-help-faq {
    gap: 8px;
    padding: 10px;
    border-radius: 20px;
  }

  .dti-help-faq__item summary {
    min-height: 54px;
    padding: 14px;
  }

  .dti-help-faq__item > p {
    padding: 0 14px 16px;
  }
}

@media (max-width: 430px) {
  .artwork-upload-flow__steps {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .artwork-upload-flow__step {
    padding: 0.7rem;
  }

  .artwork-upload-flow__step:last-child:nth-child(odd) {
    grid-column: 1 / -1;
  }
}

@media (max-width: 360px) {
  .artwork-upload-flow__steps {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.5rem;
  }

  .artwork-upload-flow__step {
    min-width: 0;
    padding: 0.55rem;
    font-size: 0.78rem;
    overflow-wrap: anywhere;
  }
}

@media (max-width: 760px) {
  .product-experience-layout--quote .product-summary-card__actions {
    display: none;
  }
}

.cms-auth-gate {
  width: min(100%, 38rem);
  margin: clamp(1.5rem, 5vw, 4rem) auto;
}

.cms-auth-gate__form {
  display: grid;
  gap: 1rem;
  margin-top: 1.5rem;
}

.cms-auth-gate__form label {
  display: grid;
  gap: 0.4rem;
}

.cms-auth-gate__form input {
  min-height: 2.75rem;
  padding: 0.65rem 0.8rem;
  border: 1px solid var(--color-border, #4a4b4c);
  border-radius: 0.35rem;
  color: inherit;
  background: #171819;
}

.cms-auth-gate__error {
  color: #ffb4a9;
}
