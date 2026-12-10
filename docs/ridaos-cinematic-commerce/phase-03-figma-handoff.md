# Phase 03 — Framework and Figma handoff

## Status

This document records the Phase 03 master build. Phase 04 has since expanded the motion handoff and vehicle asset matrix; current status and evidence are in the [Phase 04 visual QA report](phase-04-visual-qa-report.md). Structural QA covers all 44 frames, but their full rendered review remains NOT VERIFIED because the Figma Starter screenshot-call quota was reached; representative earlier captures are not a full pass.

- Design branch: feat/ridaos-cinematic-commerce-phase-01
- Project HEAD observed: 4abac2b4855316830443923583c4e4deee53207c
- Figma master: [RIDAOS — INDUSTRIAL CINEMA · MASTER DESIGN SYSTEM](https://www.figma.com/design/SLWZmkktoyKNJZ0mQ175wA)
- Stitch source: [private Ridaos Cinematic Commerce project](https://stitch.google.com/projects/16383278581809718716)
- Framework baseline: 1.1.0 at 59d70ca3eadcbe87c5e727a6feb881f203e5ad60
- Framework learning proposal: [PR #1 — exact-ID recovery in visual design handoffs](https://github.com/projectmanagmentnotion-CostaClean/digital-development-framework/pull/1), open and unmerged.

## Framework integration

The pinned ecommerce profile was adapted for direct-purchase DTI Innuro and quote-first vehicle, PPF, signage, storefront, textile, and graphic-design work. The original framework files referenced by the project were prepared locally under framework/. The project-specific AGENTS.md content remains in place and the official overlay was appended. Existing Ridaos Design Director, UX/UI Specialist, and Visual QA Engineer guides were aligned with Framework 1.1.0.

The profile keeps verified DTI rules separate from unverified project estimates, preserves the complete catalog and DTI-only publication policy, and does not enable payments, authentication, remote Supabase, or production changes.

## Stitch closure

The approved Industrial Cinema direction and existing Stitch screen family inventory were used as conceptual input. No new general proposals were generated and no Stitch screens were edited during Phase 03. The Figma frames were reconstructed as native editable layouts rather than raster-only captures.

## Figma organization

The Starter plan limited this file to three pages. The requested 12 named areas are organized as sections across those pages:

| Figma page | Sections |
| --- | --- |
| 00–03 Foundations & Motion | 00 Creative Direction · 01 Foundations · 02 Components · 03 Motion System |
| 04–07 Storefront & Services | 04 Storefront · 05 Automotive · 06 Signage · 07 Creative Studio |
| 08–11 Commerce & Handoff | 08 Commerce · 09 Account · 10 Responsive · 11 Handoff & QA |

### Foundations and brand

- 84 variables: 50 primitives, 17 dark semantic aliases, and 17 light semantic aliases.
- Seven text styles using Barlow Condensed and Space Grotesk.
- The owner's original white and black SVG variants are editable vector component trees. The white SVG is used over dark surfaces; the black SVG is used over light surfaces.
- The supplied variants share the same 21677.84 × 3689.53 viewBox, 5.8755 ratio, and three-path geometry. Observed source colors: lime #E2FF41, cyan #14ABB6, magenta #862F85.
- No paths were redrawn. Existing application CSS uses approximate brand colors; code token mapping remains pending and application files were not changed.

### Component inventory

The file contains 17 component sets with 124 variants and 15 standalone reusable components: the two original logo variants, desktop/mobile navigation, and responsive experience modules for comparison, signage, textile, graphic design, DTI film, and contact. Variant families cover:

- Buttons: Medium and Large sizes; three styles and five states each.
- Links: default, hover, focus, active, disabled.
- Fields: default, focus, error, success, disabled.
- Cards: four roles by default, hover, and focus.
- Navigation: desktop and mobile, with nested official SVG logo instance.
- Modal: open and closed.
- Configurator: empty, ready, review, unavailable.
- File upload: empty, hover, focus, uploading, error, success, disabled.
- Vehicle sizes: S/M/L/XL by default, selected, focus.
- Coverage: Basic, Partial, Semi-integral, Full wrap by default, selected, disabled.
- Cart summary: empty, populated, updating, error.
- Checkout payment: disabled, unavailable, selected; no payment processing.
- Reviews panel: pending, empty, verified structure; no invented reviews or ratings.
- Feedback: empty, loading, error, success.
- Sticker shape: Circle, Square, Die-cut by default, selected, and focus.
- PPF zone: Frontal, Impact zones, Full protection by default, selected, and focus.
- DTI film: poster, loading, disabled.

The components use token-bound fills/radii and Auto Layout. Shared navigation and button instances are used in each screen frame. The visual inventory now lists all 17 sets and indexes the three new state families.

## Screen inventory

All 22 families have one editable desktop frame at 1440 px and one mobile frame at 390 px:

1. Home
2. Catalog
3. DTI Innuro
4. Stickers
5. Textile
6. Van lettering
7. Wrapping
8. PPF
9. Commercial lettering
10. Lighted signs
11. Banners and signage
12. Storefronts
13. Graphic design
14. Upload guide
15. Quote request
16. Cart
17. Checkout
18. Order confirmation
19. Account
20. Orders and tracking
21. Contact and pickup
22. Help and FAQs

Frame content is native Figma text, Auto Layout, shapes, instances, variables, and component variants. Pending imagery is labelled as a placeholder rather than presented as Ridaos work.

## Visual QA and corrections

- Structural audit confirmed 44 frames, 22 device pairs, 1440/390 widths, and Auto Layout on the screen frames.
- A recursive geometry audit of all 44 frames found no text or descendant nodes outside their screen bounds; every text layer uses height or width-and-height resizing. The 44 direct-child section layouts had no sibling bounding-box intersections. This is structural evidence, not a substitute for rendered visual review.
- Service experiences are embedded in their matching frames: sticker shape selection, vehicle size/coverage, wrapping comparison, PPF zone selection, signage day/night, pending textile and graphic catalogs, DTI film states, and contact map/reviews. Placeholder modules remain clearly marked where source assets or verified content are missing.
- Every screen text node uses height or width-and-height auto-sizing. Every CTA measured at least as wide as its expanded label content; mobile CTA pairs are vertically stacked.
- A representative visual pass found clipped long CTA labels in the first build. The shared label auto-sizing and instance bounds were fixed across all 44 screens; mobile actions now stack vertically.
- Captures were inspected for the foundations, component showcase, home, catalog, stickers, textile, van lettering, PPF mobile, signage, DTI, checkout mobile, contact desktop, responsive matrix, and handoff register.
- A full per-frame capture pass remains NOT_VERIFIED: Figma reported the Starter screenshot-call quota had been reached. No plan upgrade was made. This is recorded in section 11 — Handoff & QA.
- Static Figma work does not certify screen-reader behavior, keyboard operation, runtime reflow, browser functionality, WCAG conformance, or Core Web Vitals.

## Motion handoff and performance

The Motion System and Handoff & QA sections now contain 16 preliminary service/page storyboards, with per-page triggers, timings, static reduced-motion states, and pending assets detailed in [page-motion-specifications.md](page-motion-specifications.md). The van selector's editable 4×4 pending-asset map is in Figma frame `39:750`.

The matrix records short CSS transitions for simple selection states and GSAP as a candidate for higher-value reveals or comparison motion. It also documents reduced-motion behavior and keeps checkout feedback immediate. These are design handoff notes only; no GSAP implementation was added.

Performance goals remain LCP ≤ 2.5 s, INP ≤ 200 ms, and CLS ≤ 0.1. They have not been measured. Deferred loading, browser profiling, and functional configurator/checkout work belong to implementation and QA.

## Pending source assets and checks

- Authorized project photography for home, product, textile, vehicle, wrapping, PPF, signage, storefront, and design-portfolio modules.
- Approved S/M/L/XL vehicle templates, the 16 size/coverage combinations, and installer-approved PPF-zone diagram and terminology.
- Final product/format/finish availability for stickers, textile, banners, signage, and other quote-first work.
- A verified map location/embed source, authentic authorized review source, and verified contact channel and business hours. Carrer d’Aragó 423 is represented only as a pickup point.
- Implementation choices for real authentication, quote/contact submission, checkout and payment remain disabled or disconnected in the Figma prototypes.

## Project protection and next action

The DTI-only Stitch project still reports updateTime 2026-12-03T09:02:33.415804Z. No Ridaos source code was changed. No production service, remote Supabase, Stripe, DTI-only project, or live payment flow was modified.

Next: follow [the Phase 04 continuation checkpoint](phase-04-continuation-checkpoint.md), complete the rendered visual pass through an available permitted path, source authorized assets and verified technical definitions, then scope Phase 05 only after the design and browser QA gates are satisfied.
