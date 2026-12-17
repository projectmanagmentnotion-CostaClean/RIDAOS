# RIDAOS Motion Design System

**Status:** Phase 04 specification, extended by the Phase 12C Signature Motion implementation. Local focused browser checks passed on 2026-12-17; this does not certify every route or assistive technology.

## Purpose

Use motion to make print, material, fit, vehicle coverage, and project states easier to understand. Preserve the Industrial Cinema direction through controlled pacing, strong still compositions, and distinct page treatments. Every action, price, selection, and important message must remain available without animation.

## Existing implementation context

The app already depends on GSAP and Lenis. Existing motion logic appears in `src/lib/animations.ts`, `src/features/motion/scrollMotion.ts`, `src/motion/cinematic/`, `src/lib/smoothScroll.ts`, `src/features/navigation/useNavigationMotion.ts`, and page-level styles. `App.tsx` synchronizes ScrollTrigger with Lenis and opts out for reduced motion. Phase 05 should extend this code rather than introduce another animation runtime. Before implementation, map page selectors and lifecycle ownership to the shared systems; do not attach a second Lenis loop or duplicate global ScrollTriggers.

Phase 12C adds native View Transitions through `src/features/navigation/signatureRouteMotion.css` and `src/lib/signatureRouteMotion.mjs`. It applies to eligible editorial/commercial route changes, with a CSS fallback. Sensitive/form journeys such as checkout, quote, account and DTI are excluded. History navigation remains native; interrupted transitions must not delay route state. Reduced motion skips the nonessential transition. This is an enhancement to route changes, not a gate or loading screen. The utility has focused unit/browser evidence in `tests/signatureRouteMotion.test.mjs` and `dist-review/phase-12b-qa-2026-12-17/signature-motion.json`.

The van carousel remains a component-scoped GSAP interaction: a single selected vehicle is visually in focus per state, input can interrupt an active transition, and touch/keyboard/CTA controls are separate from animation. Reuse nodes for transition continuity; do not render several legible vehicle positions as a simultaneous showroom. Layout remains content-driven outside the full-viewport hero.

## Motion principles

1. **Useful first:** motion explains a material, reveals a comparison, or confirms a state. Decoration alone does not justify a sequence.
2. **No waiting:** primary actions, forms, prices, content, and navigation work at first paint. No intro gate, scroll lock, scroll hijacking, or motion-gated CTA.
3. **One focal movement:** avoid animating several competing planes at once. Keep text readable while an image changes.
4. **Distinct service language:** macro material movement for DTI, graphic layers for stickers, editorial garment changes for textile, vehicle composition for vans, precise zones for PPF, and restrained confirmation for checkout.
5. **Stillness is a complete state:** the reduced-motion version preserves the same content and control hierarchy.
6. **No false proof:** conceptual imagery and placeholders never imply a completed Ridaos job, customer review, quality claim, or service promise.

## Tokens

Initial design targets; measure and tune on real devices during Phase 05.

| Token | Target | Use |
| --- | --- | --- |
| `motion.instant` | 0 ms | Reduced motion, urgent state changes, or environments with motion disabled |
| `motion.feedback` | 120–180 ms | Button, checkbox, radio, tab, and inline status feedback |
| `motion.control` | 180–260 ms | Menus, accordions, dialogs, selector state and small content swaps |
| `motion.editorial` | 380–620 ms | One-time content entry or product reveal on editorial pages |
| `motion.comparison` | 260–480 ms | Before/after or selected-zone reveal |
| `motion.hero` | 500–760 ms | Optional home/DTI hero sequence; never delays interaction |
| `motion.ease.out` | `cubic-bezier(.16, 1, .3, 1)` | Settling into a visible state |
| `motion.ease.standard` | `cubic-bezier(.2, .7, .2, 1)` | Nonessential transitions |
| `motion.distance.small` | 8–16 px | Short reveal or control feedback |
| `motion.distance.large` | 24–40 px | Editorial image movement; desktop only and nonessential |

Avoid bounce, overshoot, and repeated elastic motion. Do not use scale changes that move surrounding controls or reduce the hit target. A timing value is a ceiling for one state transition, not permission to delay a workflow.

## Technology selection

- **CSS transitions:** color, border, opacity, checkbox/radio state, simple disclosure, and hover/focus feedback. Prefer transform and opacity for nonessential movement.
- **React state:** owns the selected option and visible status. Motion is a consequence of state; it must never become the source of truth.
- **GSAP:** use only for multi-stage editorial reveals and the van image transition when a short crossfade alone is insufficient. Scope it to the route/component; use the existing shared motion infrastructure and clean timelines, listeners, and ScrollTriggers on teardown.
- **ScrollTrigger:** optional for short, one-way reveals of content already in the document. Do not pin a page, trap the scroll, defer controls, or require scroll progress to see content. Avoid on the van selector and checkout.
- **Lenis:** retain the existing app-level setup only if it preserves native keyboard, touch, browser history, anchor, and reduced-motion behavior. No route-level instance and no forced smooth scrolling for form or purchase steps.
- **Video/frame sequence:** only after real source footage or approved product imagery is supplied and a measurable visual need is established. Static poster and manual controls are mandatory fallbacks; no unmuted or surprise autoplay.

## Input, state, and accessibility rules

- Keep semantic buttons, links, radio groups, checkboxes, status text, and focus order intact. Moving or swapping a visual must not steal focus.
- Selected vehicle size, wrap type, PPF zone, and comparison position are announced by the control's accessible name/value. Do not rely on accent color alone.
- Hover adds no information unavailable to touch or keyboard. Focus remains visible and is not animated away.
- Loading, success, and error states use text and icons as well as color. Reduced motion changes the transition, not the message.
- Honor `prefers-reduced-motion` at first paint and when it changes at runtime. Disable parallax, auto-advancing media, scroll-linked travel, frame sequences, and nonessential transforms; show the correct final still immediately. Keep essential state feedback immediate.
- No carousel auto-advances. If a carousel is later approved, expose previous/next controls, pause, position, keyboard behavior, and a static reduced-motion presentation.
- Target WCAG 2.2 AA contrast and keyboard operation, but claim neither conformance nor accessibility certification until implementation is checked with browser and assistive-technology testing.

## Performance and lifecycle

- Reserve image/video dimensions before loading. Do not animate layout dimensions or insert content above the current reading position.
- Lazy-load below-the-fold media; load the hero poster with appropriate priority. Prefer responsive AVIF/WebP renditions and retain an authorized source master.
- Keep interactive selectors usable while media loads. Show a neutral placeholder/skeleton and a static fallback on load or decode failure.
- Prefer opacity/transform. Avoid filters, huge blur radii, full-screen high-frequency repaint, canvas/3D by default, and simultaneous layers on mobile.
- Check that animation assets do not compete with the hero LCP image. Measure LCP, INP, CLS, and transfer size separately in lab and field data; design targets remain ≤2.5 s, ≤200 ms, and ≤0.1 respectively.
- Test memory and cleanup during route changes and repeated open/close. Use the existing app architecture and code-splitting; do not add a package unless a documented test shows the current stack cannot meet a real requirement.

## Validation gate

At implementation, inspect 320, 375, 390, 768, 1024, 1440, and 1920 CSS px plus browser zoom at 200%. Repeat primary flows with reduced motion, touch/coarse pointer, keyboard only, slow image delivery, failed media, and route changes. Record the browser/device, state, expected and actual behavior, and evidence. Static Figma review is design evidence only.

## Inspiration boundary

MotionSites was consulted as a broad reference for the existence of categorized landing-page, hero, and section design inspiration. No paid prompt, template, code, or asset is used. RIDAOS's sequence, selector, framing, copy, and visual assets must be independently designed from the approved Ridaos art direction and owner-supplied materials.
