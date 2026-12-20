# Phase 13B / 13C local checkpoint

Date: 2026-12-20

## Recovery

- Branch: `feat/ridaos-phase-12b-automotive-carousel`.
- Starting HEAD: `235f36f5e9552380ceb15c3664ba6483390d095a`.
- Local implementation commit: `ba95d0f6158cecab1c608834a5b95fd48fa4402d`.
- Protected Preview before this work: [existing Phase 12B Preview](https://ridaos-89msf3doi-projectmanagmentnotion-costacleans-projects.vercel.app/), deployment `dpl_ETGLv7QuHvYvbDzkby5QCzkHFLSZ`.
- Source commit deployed: `f278ce77db62d5ddd278f2220a67c0919d3e1d03`. The CMS sample-label fix was deployed after the initial shell consolidation.

## Phase 13B changes

- Consolidated the existing admin shell under Web Control Center with grouped Ecommerce, Contenido, Control Center and legacy sample destinations.
- Existing routes remain links and are marked as samples. Planned destinations are non-interactive status text. The shell states that the general admin demo does not modify business data.
- Preserved existing React Aria Components and TanStack Table. Added no runtime dependencies. The five-row sample does not warrant virtualization.
- Added navigation tests for allowed routes, planned destinations and nested route highlighting.
- Added `/dist` to `.vercelignore` and a regression test so direct remote archives do not include local build output.

## Phase 13C current boundary

Content Studio uses `MockContentRepository` and browser `localStorage`. Saves and imports persist browser-local draft overrides. The local preview flag controls draft visibility in that browser. Export creates a local JSON file. None of these operations writes to a server, creates an authenticated approval, or publishes the website. Copy was corrected to state this; the “approval” card is explicitly an example. Shared CMS, durable version history and authorized publication are not implemented.

## Verification

- `npm test`: 194/194 PASS.
- `npm run lint`: PASS.
- `npm run build` (TypeScript + Vite): PASS; 1,941 modules transformed.
- `git diff --check`: PASS; only Git's existing LF-to-CRLF working-copy notices were printed.
- Vercel dry-run PASS: one archive chunk, 15,334,625 bytes, 334 ignored paths. It excluded `.env.local`, `.git`, browser profiles, `dist`, tests, QA reports/backups and the QA sandbox endpoint.
- The first deployment `dpl_3faWPA8SQy6jk5zPzGZwa4HNo1Vw` is superseded by `dpl_12zDWxhRbspZUW6G5dkDgbPzhGRo`, `READY`, `environment=preview`, `productionUrl=null`, with `vercel_authentication`. Current URL: https://ridaos-imi59vpmn-projectmanagmentnotion-costacleans-projects.vercel.app/ . An anonymous HTTP request to the current deployment returned `302` to Vercel SSO.
- Authenticated Chrome rendered Home, the grouped admin menu, Content Studio, van product and DTI. On the newest deployment the CMS text identified browser-local drafts, no publication and the approval workflow as a sample. On the prior deployment, DTI kept “Añadir al carrito” disabled and stated it sends no real order or charge; the CMS-only update did not change DTI code/configuration. This is focused visual/browser verification, not full responsive or accessibility certification.
- The CLI initially could not resolve Vercel DNS in the restricted environment. The authorized network-enabled retry completed the preview deployment; no Production, domain, DNS or variable setting was changed.
- Existing Preview remains protected by Vercel Authentication. DTI is fail-closed there due Preview-only public settings scoped to older Git branches; no DTI transaction was run.

## Framework and gates

- GitHub release endpoint reports DDF `v1.4.0` as the latest stable release, published 2026-12-20.
- This project remains adopted at DDF 1.1.0 until the version change is reviewed explicitly. No project `AGENTS.md` replacement or automatic migration was made.
- Existing CRM/ERP/finance/employee/inventory/advanced-production screens are preserved as legacy samples pending dependency/security review; no new development is planned in those areas.
- No changes to Production, `main`, DNS, Stripe, Supabase, Brevo, remote environment configuration or real customer data.
- No push or merge is recorded in this checkpoint.
- Release remains **NO-GO**. DTI Preview certification, role/RLS gate for shared administration, real CMS persistence/security, checkout/payment acceptance, legal/commercial inputs and visual/accessibility/performance gates remain open as applicable.

## Next actions

1. Complete test/lint/build/diff check against the final source and commit the exact reviewed files locally.
2. Deploy only the source archive to the existing protected Preview if the authorized Preview path remains available, then verify protection and the revised admin/CMS screens in authenticated browser.
3. Keep CMS and ecommerce in demo/fail-closed state until the isolated QA service authorization and credentials are available; do not widen scopes or use Production.
4. Audit dependencies before removing any legacy module.
5. Continue Phase 13C with a reviewable CMS persistence and authorization design using existing architecture; proceed through 13D–13F only behind their stated data, security and payment gates.
