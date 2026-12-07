# Page Motion Specifications

**Status:** implementation is partial and reviewed on the local build (2026-12-07); this is not full motion acceptance. The interaction specs below remain the target. For route-by-route code coverage and asset blockers, see “Phase 07A implementation check” below.

Use the tokens and gates in [Motion Design System](motion-design-system.md). Durations are initial maximum targets. Each page must render correctly in its final static state before any animation begins.

| Page / route family | Motion composition | Interaction and trigger | Reduced-motion / failure state |
| --- | --- | --- | --- |
| Home | Editorial product/print stills reveal one plane at a time; limited depth only where imagery supports it | Optional short hero crossfade at load; section reveals once when entering view; CTA remains visible immediately | Complete hero still and all text visible at first paint; no parallax |
| DTI Innuro | Close surface detail with restrained light/texture change, anchored by a true product still | A single short reveal after the poster is ready; film/configurator state changes remain immediate | Static poster and existing working DTI configuration; preserve its product facts and validation gates |
| Stickers | Shape, cut edge, and finish swatches use layered graphic wipes tied to the chosen option | User selects shape/finish; image follows state, with no auto-rotation | Show selected swatch and static sample; selection is still announced |
| Textile | Editorial garment/contact-sheet change with crop matched between supplied views | Manual previous/next or explicit filter; no autoplay | Static catalog grid and visible controls |
| Van lettering | Vehicle still crossfades between the chosen one of 16 size/coverage compositions; see [vehicle experience](cinematic-vehicle-experience.md) | User selects size and coverage; update preview and quote summary as one state | Stable static vehicle placeholder with selected labels, or a text-only selector if assets fail |
| Wrapping | Matched before/after comparison reveals a supplied paired image, without implying a particular Ridaos job | Accessible divider/toggle; explicit input only | Side-by-side static pair with labels |
| PPF | Technical silhouette highlights the selected approved zone; no fabricated material effect | Explicit zone selection, with a short local highlight | Static diagram or text selector; zone labels remain visible |
| Commercial lettering | Architectural still changes from unbranded to proposed signage only when both images are owner-authorized or marked conceptual | Manual compare toggle; no automatic transition | Neutral labeled conceptual frame; do not call it a completed installation |
| Lighted signs | Matched day/night photos transition through a short exposure crossfade | User-controlled day/night switch | Default still plus labeled day/night controls |
| Banners and signage | Format cards disclose one application detail at a time; no kinetic background | User selection / card disclosure | Static format cards and labels |
| Storefronts | Matched storefront pair reveals the proposed graphics with fixed perspective | User-controlled before/after; imagery must be approved | Static labeled pair or neutral placeholder |
| Graphic design | Portfolio composition uses a horizontal editorial reveal only for supplied, authorized case images | Manual project selection; no shuffled fake work | Static portfolio list with project type, credits, and authorized images only |
| Contact | Map remains static/lazy; review cards may fade in only after authorized real review data exists | User-controlled map load after consent where required; review source/date remain visible | Pickup details remain text-first; map link fallback; pending review state says no authorized feed is connected |
| Catalog and configurators | Local state changes highlight selected option; no scroll-linked configurator | Explicit option selection; error, loading, and empty states are state-driven | Keep input, validation, summary, and retry immediate; do not hide unavailable items |
| Cart and checkout | Very short confirmation on quantity/save/status; totals never animate through false interim values | React state commits first, then optional status fade | Static total and explicit live status; payment remains subject to existing gates |
| Account and orders | Small disclosure and progress status transitions only | User-controlled expand/collapse, route, or refresh | No auto-refresh or indefinite spinner; show current state and recovery action |

## Shared exclusions

- No scroll-jacking, required cinematic intro, auto-advancing carousel, custom cursor, or animation-only navigation.
- No motion that makes text or a primary action appear only after a wait or scroll.
- No generated frame or stock photo presented as completed Ridaos work.
- Contact reviews, official channels, location claims, hours, and service promises remain pending until verified.

## Handoff annotations

For each Figma frame, document trigger, state source, timing token, reduced-motion still, loading/error fallback, and required media ID. The current master contains preliminary storyboards and several service modules; this specification does not claim that all 16 route experiences are prototyped or that all 44 screens passed visual inspection.

## Phase 07A implementation check — priority routes

| Route | Local implementation checked | Still depends on assets/approval |
| --- | --- | --- |
| Home | Shared GSAP hero/section reveals; calls to action render immediately. | Matched real editorial print/workshop imagery for any image-led reveal. |
| DTI | Shared GSAP reveal on desktop with motion opt-out; configuration and price remain available without reveal. | Authorized product/material stills for any surface-level reveal. |
| Van lettering | 16 size/coverage controls update URL, selected summary and quote URL; placeholder is explicitly conceptual and reduced-motion-safe. | 16 approved vehicle images for the actual crossfade-by-combination experience. |
| Wrapping | Local concept switch updates its visual; CSS transitions use reduced-motion fallback. | Matched authorized before/proposal images for a genuine comparison. |
| PPF | Explicit front/side/orientation choices highlight the local visual zone; CSS transitions opt out for reduced motion; labels disclaim technical scope. | Installer-approved zone diagram, vehicle photos, and approved coverage claims. |
| Lighted signs | User-controlled day/night conceptual ambience; state remains labeled and CSS transitions stop under reduced motion. | Matched authorized day/night photography before presenting a real installation. |

The route matrix exercised reduced motion across all seven viewports. It confirms the preference query is active; it does not prove a full motion/perceptual acceptance review. No image-dependent animation is represented as completed work. See the [owner asset production sheet](phase-07a-owner-asset-sheet.md).
