# Phase 04 — Visual QA report

**State: PARTIAL — full rendered visual inspection is NOT VERIFIED.** The Figma Starter screenshot-call quota remains exhausted. Structural inspection covers all 44 page frames; it is not being reported as a visual pass.

## Scope and evidence

- Figma master: [RIDAOS — INDUSTRIAL CINEMA · MASTER DESIGN SYSTEM](https://www.figma.com/design/SLWZmkktoyKNJZ0mQ175wA).
- Figma file key `SLWZmkktoyKNJZ0mQ175wA`; connected session `c3d56031-b531-4867-8c03-21217dae6030`.
- All 44 screen frames were read directly by node ID: 22 desktop at 1440 px and 22 mobile at 390 px.
- Recursive geometry audit: zero text layers and zero descendants outside their owning screen bounds; all screen text layers resize by height or width-and-height; zero intersections between direct-child section boxes.
- CTA bounds and mobile CTA stacking were previously corrected in Phase 03. Their current geometry was rechecked, but the complete rendered appearance was not.
- Solid-color contrast screening covered 1,368 text nodes against their nearest fully opaque solid ancestor fill. No result fell below its size/weight threshold; the minimum observed ratio was 6.25:1. Thirty-six text nodes did not have a measurable solid ancestor (for example, complex/non-solid backgrounds). This screening does not resolve text over images, gradients, blends, or transparency, and does not certify WCAG 2.2 AA.
- Component inventory currently has 17 sets and 124 variants. Vehicle size, coverage, sticker-shape, PPF-zone, and DTI-film state sets were inspected structurally.
- Contrast thresholds used for the screen were 4.5:1 for normal text and 3:1 for large/bold text. The check used resolved Figma solid fills and the nearest fully opaque solid ancestor; it did not infer contrast against photos or layered fills.
- Historical Phase 03 representative captures are recorded in [the Phase 03 handoff](phase-03-figma-handoff.md); those samples do not prove all 44 frames passed.

## Component/state inventory checked structurally

| Component set | Variants | State axes / coverage |
| --- | ---: | --- |
| Button / Medium | 15 | 3 styles × 5 states |
| Button / Large | 15 | 3 styles × 5 states |
| Form Field | 5 | Default, Focus, Error, Success, Disabled |
| Feedback State | 4 | Empty, Loading, Error, Success |
| Card | 12 | 4 roles × Default, Hover, Focus |
| Link | 5 | Default, Hover, Focus, Active, Disabled |
| Modal | 2 | Closed, Open |
| File Upload | 7 | Empty, Hover, Focus, Uploading, Error, Success, Disabled |
| Configurator | 4 | Empty, Ready, Review, Unavailable |
| Vehicle Size | 12 | S/M/L/XL × Default, Selected, Focus |
| Coverage Option | 12 | Basic/Partial/Semi-integral/Full wrap × Default, Selected, Disabled |
| Cart Summary | 4 | Empty, Populated, Updating, Error |
| Checkout Payment | 3 | Disabled, Unavailable, Selected; no payment processing |
| Reviews Panel | 3 | Pending, Empty, Verified structure; no invented review data |
| Sticker Shape | 9 | Circle/Square/Die-cut × Default, Selected, Focus |
| PPF Zone | 9 | Frontal/Impact zones/Full protection × Default, Selected, Focus |
| DTI Film State | 3 | Poster, Loading, Disabled |

The 17 sets total 124 variants. The 15 standalone reusable components are the two official logo variants, desktop/mobile navigation, desktop/mobile comparison, desktop/mobile day/night signage, desktop/mobile textile catalog, desktop/mobile graphic portfolio, desktop/mobile contact map/reviews, and the mobile DTI poster. This inventory check does not visually accept each variant or establish runtime behavior.

## Visual inspection limitation

Figma reported its Starter screenshot-call limit. The permitted `figma_download_assets` export produced a temporary PNG export for Home Desktop (`12:31`), but the available browser blocked that temporary asset URL with `ERR_BLOCKED_BY_CLIENT`; fetching it from the local JS environment also failed. The embedded Figma MCP app cannot provide screenshots of its nested frames. No plan upgrade, alternate account, or restriction bypass was attempted. No further screenshot calls were made.

## Screen-by-screen register

`STRUCTURE CHECKED` means only geometry, text resizing, and top-level section bounds were inspected. Every row remains `VISUAL NOT VERIFIED` in Phase 04.

| Family | Desktop frame (1440 px) | Mobile frame (390 px) | Structural result | Rendered visual result |
| --- | --- | --- | --- | --- |
| Home | `12:31` | `12:90` | STRUCTURE CHECKED | NOT VERIFIED |
| Catalog | `12:139` | `12:198` | STRUCTURE CHECKED | NOT VERIFIED |
| Stickers | `12:247` | `12:306` | STRUCTURE CHECKED | NOT VERIFIED |
| Textile | `12:355` | `12:414` | STRUCTURE CHECKED | NOT VERIFIED |
| Van lettering | `12:464` | `12:523` | STRUCTURE CHECKED | NOT VERIFIED |
| Wrapping | `12:572` | `12:631` | STRUCTURE CHECKED | NOT VERIFIED |
| PPF | `12:680` | `12:739` | STRUCTURE CHECKED | NOT VERIFIED |
| Commercial lettering | `12:789` | `12:848` | STRUCTURE CHECKED | NOT VERIFIED |
| Lighted signs | `12:897` | `12:956` | STRUCTURE CHECKED | NOT VERIFIED |
| Banners and signage | `12:1005` | `12:1064` | STRUCTURE CHECKED | NOT VERIFIED |
| Storefronts | `12:1113` | `12:1172` | STRUCTURE CHECKED | NOT VERIFIED |
| Graphic design | `12:1222` | `12:1281` | STRUCTURE CHECKED | NOT VERIFIED |
| Upload guide | `12:1330` | `12:1389` | STRUCTURE CHECKED | NOT VERIFIED |
| Quote request | `12:1438` | `12:1497` | STRUCTURE CHECKED | NOT VERIFIED |
| DTI Innuro | `15:31` | `15:90` | STRUCTURE CHECKED | NOT VERIFIED |
| Cart | `15:139` | `15:198` | STRUCTURE CHECKED | NOT VERIFIED |
| Checkout | `15:247` | `15:306` | STRUCTURE CHECKED | NOT VERIFIED |
| Confirmation | `15:355` | `15:414` | STRUCTURE CHECKED | NOT VERIFIED |
| Account | `15:464` | `15:523` | STRUCTURE CHECKED | NOT VERIFIED |
| Orders | `15:572` | `15:631` | STRUCTURE CHECKED | NOT VERIFIED |
| Contact and pickup | `15:680` | `15:739` | STRUCTURE CHECKED | NOT VERIFIED |
| Help and FAQs | `15:788` | `15:847` | STRUCTURE CHECKED | NOT VERIFIED |

The Phase 04 van combination asset-map frame `39:750` is an additional design/handoff frame, not a forty-fifth storefront screen.

## Corrections and remaining issues

| ID | Finding | Action / evidence | State |
| --- | --- | --- | --- |
| VQA-01 | Long CTA labels were clipped in representative Phase 03 captures. | Button label sizing and instance bounds were corrected across 44 frames; current CTA geometry was rechecked. | Corrected; rendered recheck pending |
| VQA-02 | The van selector showed M and Partial as if already selected before a customer choice. | Reset both options to Default on desktop and mobile in Figma. | Corrected; rendered recheck pending |
| VQA-03 | The four-by-four vehicle combination plan had no visible asset map. | Added editable Figma frame `39:750` with 16 explicitly named asset slots, all marked pending. | Added; real assets pending |
| VQA-04 | Motion handoff represented only ten storyboard rows and the summary exceeded its frame width. | Expanded the Motion System and Handoff & QA register to 16 service/page families; constrained the clipped summary to the 1280 px frame. | Corrected structurally; rendered recheck pending |
| VQA-05 | Authorized vehicle images, wrap comparisons, textile/portfolio examples, sign/storefront photos, and PPF diagram are unavailable. | Kept each absent asset as a placeholder. No client work, technical specs, or proof imagery was invented. | Pending owner/installer assets |
| VQA-06 | Map, business hours, WhatsApp/contact channel, and authentic review source are not verified. | Keep contact module placeholder/text-first; no maps/reviews are claimed as live or authorized. | Pending owner/source verification |
| VQA-07 | Full appearance inspection of all 44 screens is not possible through the current capture path. | Preserve per-frame status as NOT VERIFIED; resume with a permitted rendered review path and record actual results. | Open blocker |
| VQA-08 | Thirty-six text nodes have no measurable fully opaque solid background ancestor in the screening pass. | Inspect against actual rendered backgrounds during the visual pass. | Pending rendered review |

## Acceptance boundary

No screen is marked visually accepted from structure alone. Keyboard/touch operation, focus order, error recovery, WCAG 2.2 AA, browser zoom/reflow, runtime animation, LCP/INP/CLS, and field performance remain separate implementation/browser checks. Current targets remain design goals only.
