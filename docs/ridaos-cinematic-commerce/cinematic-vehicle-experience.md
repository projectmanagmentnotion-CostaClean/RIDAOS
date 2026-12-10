# Cinematic Vehicle Experience — Van Lettering

**Status:** proposed design and implementation brief; no licensed vehicle set has been supplied and the selector is not implemented.

## Conversion flow

The experience is a quote-led configurator. The customer selects a size and a coverage type, sees the matching visual if it exists, and carries those choices into a quote request. The experience must not show a public price, guarantee fit, or imply that a conceptual design is a completed customer job.

1. Start with an unselected prompt: choose vehicle size and coverage. Do not silently preselect an option.
2. Select exactly one size: S, M, L, or XL.
3. Select exactly one coverage: Básica, Parcial, Semi-integral, or Integral.
4. Show the selected labels and a matching preview, or an honest pending-asset state.
5. Keep `Solicitar presupuesto` visible. It opens the quote journey with the selected values preserved and editable.
6. Offer WhatsApp only when Ridaos provides the official channel. The user explicitly initiates the handoff; prefill a concise text summary of service, size, coverage, and any supplied design reference. Do not auto-send or attach personal files without the user choosing them.

## The 16 option pairs

| Vehicle size | Básica | Parcial | Semi-integral | Integral |
| --- | --- | --- | --- | --- |
| S | `S-basic` | `S-partial` | `S-semi-integral` | `S-full` |
| M | `M-basic` | `M-partial` | `M-semi-integral` | `M-full` |
| L | `L-basic` | `L-partial` | `L-semi-integral` | `L-full` |
| XL | `XL-basic` | `XL-partial` | `XL-semi-integral` | `XL-full` |

These IDs are internal asset/state keys only. They are not product SKU names or claims that each coverage definition has been technically approved. The owner and installer must confirm what each term includes before publication.

## Composition and imagery

- Prefer 2D image assets to a real-time 3D engine. Use one consistent approved van family, three-quarter angle, camera height, wheel position, background, scale, and lighting across all 16 combinations.
- The van occupies a stable central area; leave a consistent safe zone for selection controls and the quote action. Keep the vehicle legible at 320–390 px, not just desktop.
- Preserve true van and design proportions. Do not use perspective warps that alter the vehicle, wheelbase, windows, lights, or body panels. Do not invent a customer logo or a real-world installation.
- If a full 16 image set is unavailable, ship no fabricated comparison. Use a neutral clearly labelled conceptual placeholder, or show the selector and text summary without a vehicle visual until authorized assets arrive.
- Crossfade only after the replacement image decodes; reserve the image box to prevent layout shift. Keep the previous frame until the next is ready. On failure, retain a static fallback and all selected labels.

## State model and controls

- Two labeled radio groups, each keyboard-operable with arrow keys and visible focus. Each option has at least a 44 × 44 CSS px touch target in implementation.
- Announce the selected size and coverage through the control value and a concise polite live summary; avoid announcing every animation frame.
- The image is decorative when the same selection is already exposed in text. If it contains additional information, provide a short accurate description that explicitly identifies a concept image when appropriate.
- Loading state has a fixed aspect ratio and a textual status. Error state offers retry or text-only continuation. Missing assets do not disable the quote CTA.
- Do not automatically start a preview sequence or cycle through the 16 combinations.

## Motion and responsive behavior

- On selection, update the semantic state first. If the matching media is ready, use a 180–260 ms opacity crossfade; a single restrained 2–4% crop adjustment may be tested only if it causes no layout movement or motion discomfort.
- On slow or failed media, keep the current image and show a small loading/error status. Do not flash blank or stretch the new image.
- Desktop: selector and preview can sit side by side, with the selected state adjacent to its control. Keep the preview at a consistent ratio.
- Mobile: preview first or selector first according to the proven journey; default to preview followed by controls, with quote CTA directly after the summary. Do not pin the selector or require horizontal vehicle dragging.
- Reduced motion: replace immediately or keep a static preview; no camera travel, parallax, zoom sequence, or frame-by-frame animation.

## Quote and WhatsApp payload

Proposed text fields, subject to the existing quote implementation and owner verification:

- Service: rotulación de furgoneta.
- Size: selected S/M/L/XL.
- Coverage: selected confirmed label.
- Optional vehicle make/model/year and notes, if the business confirms they are useful.
- Optional photo/artwork attachment selected by the user.

No phone number, response time, price, material, guarantee, service area, or contact channel is assumed here. The selected values must survive back/forward navigation and be editable before submission. A WhatsApp link is not considered delivered until the official destination and behavior are verified.

## Reduced-motion and acceptance

Every combination must remain selectable with keyboard, touch, reduced motion, and failed/slow images. Verify all 16 pairs at 320, 375, 390, 768, 1024, 1440, and 1920 CSS px, then test zoom at 200%. Check that the selected state, quote summary, and primary action stay visible without motion. The existing Figma vehicle controls are preliminary components, not proof of the complete 16 visual combinations or browser functionality.
