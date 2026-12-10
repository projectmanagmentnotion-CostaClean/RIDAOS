# Figma blueprint — Stage B

Figma is authenticated through the connected integration. This document is the original preparatory blueprint; Phase 03 has since created the master and reconstructed the design system. See [Phase 03 Figma handoff](phase-03-figma-handoff.md) for the as-built file, screens, verification, and remaining work. Industrial Cinema was approved before the Figma build.

The Figma Starter plan allows three pages. The requested twelve named areas are grouped as sections across three pages. A full screenshot review of all frames is still pending because the Starter screenshot-call quota was reached.

## Original blueprint (planning reference)

1. 00 — Read me: scope, approved Stitch links, owner, decision status.
2. 01 — Foundations: semantic color/type/spacing/layout/motion variables and legacy mapping.
3. 02 — Components: controls, cards, navigation/drawer, form, upload, configurator, price summary, quote, vehicle selector, comparison, feedback and map.
4. 03 — Commerce: home, DTI, stickers/apparel, catalog/product, cart, checkout, order status/account.
5. 04 — Services: van lettering, vehicle/wrap, PPF, business signage, graphic design, contact.
6. 05 — Prototype: direct-purchase and custom-quote journeys; mobile and desktop start points.
7. 06 — Handoff: responsive rules, state inventory, annotations, approved asset references and open questions.

## Foundation and component rules

- Map existing code tokens before naming replacements; retain DTI-specific values where their product context requires them.
- Use semantic variables and scoped styles; expose tokens as variables rather than hard-coded values in repeated components.
- Components use Auto Layout, content-driven height, clear minimum control size, text wrapping, and component properties for genuine variants.
- Include hover, focus-visible, pressed, disabled, loading, success and error states where relevant. Include empty/error/loading page states as frames or annotations.
- Responsive screens: 320–430 mobile, 768 tablet, 1024 compact desktop, 1440 desktop; include 1920 review for key layouts.
- Prototype keyboard-reachable primary actions and back/recovery paths. Motion annotations include reduced-motion equivalent.

## Handoff gate

Design Director and UX Specialist approve the token mapping, component API, desktop/mobile layouts, and both customer journeys. QA reviews legibility, zoom/reflow, focus, and state completeness. Record explicit approval before motion storyboards or code implementation.

## As-built handoff

The editable master contains 84 variables, seven text styles, 17 component sets with 124 variants, 15 standalone reusable components, and 44 native desktop/mobile screen frames across the 22 page families. Service-specific selection and comparison modules are embedded in matching frames. Phase 04 expanded the motion handoff to 16 service/page families and added the 4×4 van asset map; see the [Phase 04 report](phase-04-visual-qa-report.md). The structural pass verified frame sizes, text auto-sizing, CTA fit, and mobile CTA stacking, but the complete rendered review of 44 screens remains NOT VERIFIED.

The full per-frame capture review, browser reflow and interaction tests, accessibility audit, and LCP/INP/CLS measurements remain pending. See the handoff register and resource list in phase-03-figma-handoff.md.
