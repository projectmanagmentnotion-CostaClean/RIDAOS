# Performance and responsive validation plan

**Status:** targets and method only. No performance metrics have been measured for this phase.

## Acceptance targets

| Metric | Target | Measurement interpretation |
| --- | --- | --- |
| LCP | ≤ 2.5 s | Report lab results by route/template and field 75th percentile separately. Confirm the actual LCP element and its resource priority. |
| INP | ≤ 200 ms | Field 75th percentile is the acceptance metric. Lab click/keyboard traces diagnose expensive interactions but do not substitute for field INP. |
| CLS | ≤ 0.1 | Report lab trace and field 75th percentile separately; inspect layout shifts across image, font, consent/map, sticky-summary and loading states. |

These are goals, not current results. The existing performance budget documents the targets; there is no recorded baseline in Phase 04.

## Current evidence and constraints

- Vite route pages are already loaded with `React.lazy` and `Suspense` in `src/App.tsx`.
- `gsap` and `lenis` are already declared dependencies. `src/lib/animations.ts` connects GSAP ScrollTrigger and Lenis; `src/motion/cinematic/useCinematicScroll.ts` dynamically imports GSAP/ScrollTrigger; `src/lib/smoothScroll.ts` manages the Lenis instance and reduced-motion fallback.
- `src/components/home/HomeVehicleScrollSequence.tsx` uses an image-frame canvas sequence, nearby-frame loading, `fetchPriority` and bounded frame retention. Actual frame weights, decode time and mobile memory use still require measurement.
- Reduced-motion handling exists in shared CSS, `smoothScroll.ts`, cinematic scroll and other feature styles. Verify behavior in the built browser experience; source presence alone is not a pass.
- `package.json` declares no Playwright, Lighthouse, or `web-vitals` dependency. Do not report browser automation, Lighthouse scores, RUM or Core Web Vitals as run/available from the current project.
- No image transfer budget should be invented before an authorized production-asset inventory exists.

## Laboratory method

1. Use a recorded browser/build version and the same reviewed commit. Prefer a production-mode local build served locally; do not deploy for measurement.
2. Exercise representative templates and interactions: home (cinematic sequence), catalog/category, product configurator and upload, vehicle selector, contact/map when implemented, cart, checkout, and confirmation. Include full-catalog and DTI-only routing configurations as separate cases when the host policy applies.
3. Run each case at least three times under a documented cache state and device profile. Report median and range for lab timing; do not combine results from materially different throttling or viewport conditions.
4. Capture navigation timing, LCP element/resource, CLS layout-shift attribution, and performance traces for a product selection, upload feedback, cart update, menu/drawer, and quote CTA. Treat interaction traces as INP diagnostics only.
5. Use Lighthouse/Chrome DevTools if already available in the test environment. If adding a CLI or browser dependency is later proposed, record the exact package/version, security review and approval before installation. No paid tool or remote test service is required by this plan.

## Asset and runtime acceptance

- Inventory approved images/video/frame sequences by route, dimensions, format, encoded bytes, rights/source, responsive variants and intended loading priority before setting a byte budget.
- Use AVIF/WebP when supported and appropriate, with source/fallback handling; provide `srcset`/`sizes` for responsive images and intrinsic width/height or `aspect-ratio` to prevent layout shift.
- Prioritize only the true above-the-fold LCP image; avoid preloading every hero asset. Lazy-load below-fold media and secondary modules. Do not autoplay heavy video; use an accessible static poster and explicit user control when motion/video is optional.
- Profile the 300-frame home sequence (`src/lib/frameSequence.ts`) on a representative low/mid-range mobile device: first useful frame, decode and memory retention, scroll responsiveness, resize handling, and failed-frame fallback. The implementation already limits a nearby frame window, but no performance pass has verified it.
- Favor transform/opacity for motion, cap simultaneous timelines and active listeners, and clean GSAP/ScrollTrigger contexts on unmount. Avoid scroll hijacking, forced introductions, large pin distances and animations that delay purchase controls.
- Keep menu, selectors, upload, price summary, cart and checkout feedback immediate. Do not run decorative animation on input-critical paths.
- For an authorized Google Maps integration, defer the embed until the approved consent rule allows it; reserve layout dimensions before load. Do not add a map URL, tracker, review widget or remote resource before source and privacy review.

## Responsive, zoom and accessibility matrix

Run the relevant page template and interaction states at each viewport; include browser zoom at 200% and long Spanish text/file names. A template pass does not certify every route.

| CSS viewport | Primary checks |
| --- | --- |
| 320 px | Single-column reflow, no horizontal scroll, reachable navigation/actions, long labels and fields |
| 375 px | Common small-phone viewport; selector and sticky summary do not obscure content |
| 390 px | Figma mobile baseline and touch navigation |
| 768 px | Tablet breakpoint behavior, menu transition, card/grid changes |
| 1024 px | Compact desktop/tablet controls and image crop |
| 1440 px | Figma desktop baseline; content max-width and vehicle framing |
| 1920 px | No stretched line lengths/media; centered shell and useful negative space |
| 200% zoom | Reflow and operation without loss of text, buttons, dialogs, file feedback or status |

At all sizes, manually check keyboard order, visible focus, labels/descriptions/errors, non-color state cues, Escape/return focus for dialogs, target sizing against WCAG 2.2 AA, reduced-motion behavior, and contrast. Normal text needs at least 4.5:1 contrast and large text at least 3:1 where WCAG criteria apply; do not claim AA compliance from token inspection alone.

## Field data

No field Web Vitals collector is declared. Before collecting real-user metrics, decide the lawful/consented data scope, retention, sampling and destination. Prefer an already-approved first-party platform; otherwise propose the smallest necessary dependency and privacy/security review before implementation. Report LCP, INP and CLS at the field 75th percentile by route/device only when enough valid observations exist, with the time window and sample size. Do not send project/customer information to an unapproved analytics service.

## Commands and evidence for the implementation phase

The project exposes `npm run lint`, `npm test`, `npm run build` and `npm run preview`. None were run during this documentation task. After an implementation change, record the exact command output and commit; use a browser/device matrix with route, state, viewport, zoom, browser version, trace/screenshot reference and defect result. Keep visual QA, keyboard/accessibility checks, lab metrics, field metrics and release approval as distinct acceptance records.

## Not authorized by this plan

No Production deployment, live-payment change, Supabase remote mutation, DTI-only policy change, tracking activation, paid service, DNS update, or data migration. Performance results from a local lab cannot authorize or predict production field performance by themselves.
