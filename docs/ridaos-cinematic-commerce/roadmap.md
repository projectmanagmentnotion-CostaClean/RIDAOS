# Master roadmap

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
