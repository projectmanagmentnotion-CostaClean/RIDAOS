# Master roadmap

## Active consolidation — 2026-12-18

Phase 12 local development is consolidated on `feat/ridaos-phase-12b-automotive-carousel` at `8a089caff7771568849b6fac7a517f189479375d`. The latest candidate is READY in a protected Vercel Preview at [rotulación de furgonetas](https://ridaos-cfjoalc1h-projectmanagmentnotion-costacleans-projects.vercel.app/#/producto/rotulacion-furgonetas); deployment `dpl_FBPyRnazjwpMi1gHm6JugDTKoe84` was created with `vercel deploy --archive=tgz` and Vercel's remote build, without GitHub push, `--prebuilt`, promotion or Production. Project SSO is enabled. The reviewed uncompressed dry-run manifest contained 1,354 files / 29,889,366 bytes, zero unsafe entries, and all 24 approved responsive vehicle WebPs. The operations activity link now has 5.76:1 text contrast and 6.51:1 keyboard focus indicator contrast against its card. Phase 13A's ADR remains the architecture reference; Phase 13B has admin visual foundations but remains demo-only without real-data connections. Production and `main` remain unchanged. Release decision: **NO-GO** until branch-matched DTI QA configuration and remaining human accessibility/performance gates are complete.

### Phase 12 exit criteria

| Workstream | State | Evidence / remaining gate |
| --- | --- | --- |
| Branch graph | Local ancestry verified; no merge to main | [Consolidation report](phase-12-final-consolidation.md); DTI worktree remains separate |
| Commercial UX | Compactness and category hero typography corrected; final visual signoff remains partial | 37 routes × seven widths geometry + 74 full-page captures across 390/1440; remaining states need focused review |
| Automotive | Protected Preview visual check complete | 12 authorized designs render in the single-van carousel; 24 responsive WebP files are packaged from private originals; configurator retains 16 independent options |
| Signature Motion | Implemented on eligible routes; forms/checkout excluded, history and reduced motion checked | Focused `signature-motion.json`; full-route and assistive-technology certification still open |
| Performance | Local transfer/nav data recorded | Standardized LCP/CLS/TBT remain open: Lighthouse/Playwright are absent, CDP runner could not start Chrome/Edge headless, and the integrated browser could not reach local loopback; field Web Vitals unavailable |
| Release | Not ready | DTI QA values exist only as Preview variables on older branches, not this local-source candidate; human contrast/200% zoom and reproducible local lab performance gates remain |

Latest Preview load observation (2026-12-18): vehicle route Navigation Timing 268.2 ms DOMContentLoaded / 453.7 ms load in one Chrome session; 109 resource entries, including about 2.52 MB transferred WebP. This does not close standardized LCP/CLS/TBT; early instrumentation is still blocked in the current browser bridge.

### Phase 13B start

The operational dashboard design system has started with an incremental administrative foundation: neutral cards, clearer state colors and contrast, visible keyboard focus, responsive themes, reduced motion, and a mobile section-navigation control. The existing panel remains explicitly demo-only and has no real order/DTI/Supabase connection. Follow ADR-13A: React Aria Components for complex interactions, TanStack Table for real filtered lists, and TanStack Virtual only after measured need. No dependencies or data integrations were added.

### Phase 13A exit criteria

The audit deliverables are the comparison matrix, ADR, sitemap, module inventory, process states and role matrix in [Phase 13A dashboard architecture](phase-13a-dashboard-architecture.md). Acceptance is architectural only. Do not start a full dashboard build until an owner selects a pilot workflow and its real data/permissions. Keep current general Admin demo clearly marked; preserve isolated DTI QA.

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
