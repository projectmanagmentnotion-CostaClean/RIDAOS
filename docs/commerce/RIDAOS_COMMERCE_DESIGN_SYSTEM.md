# RIDAOS Commerce Design System — V2 foundation

Status: local implementation foundation. It does not replace the wider storefront's established identity or certify the rendered UI. Tokens live in `src/styles/commerceTokens.css` and are imported before the app.

## Direction

- **Campaign/editorial:** cinematic industrial imagery, stronger display scale and selective motion. Imagery should lead; overlays must not compete with calls to action.
- **Shopping/product:** functional hierarchy, clear options and price, restrained surfaces, predictable controls and visible operational conditions. Do not apply campaign effects to product decisions or checkout fields.
- **Identity:** existing Ridaos black/graphite surfaces, lime action color, cyan information color and pink editorial accent. Do not introduce a second brand palette.

## Tokens

The CSS file defines semantic surfaces, primary and supporting text, action/information/editorial accents, font stacks, a fluid heading scale, body leading, spacing, widths, control targets, radii, focus, shadows, motion and stacking layers. It relies on system fonts to avoid a render-blocking font request. Mobile dimensions use fluid heading sizing and at least 44 px for interactive targets.

Use semantic names (for example `--commerce-text-secondary`) in Commerce V2 components. Do not couple new components to neon color primitives when a semantic alias exists. Existing unrelated storefront classes are left alone during this foundation increment.

## Accessibility and motion

- Supporting text uses the same accessible muted color token as secondary copy. `--ridaos-subtle` is not used for small essential commerce text because its contrast on graphite is below 4.5:1.
- Keyboard focus is visible with the shared cyan ring; controls should retain a 44 px minimum target.
- `prefers-reduced-motion: reduce` sets shared duration tokens to zero. Components still need to avoid unnecessary motion and must provide usable static states.
- Current numeric contrast regression checks cover primary and supporting text against page and panel surfaces. They do not prove contrast for translucent compositing, images, browser rendering, or every legacy component.

## Responsive use

Use `--commerce-content-width` and `--commerce-reading-width` for content bounds, fluid type for headings and safe-area insets in full-screen mobile panels. Confirm final spacing and touch behavior in Safari/iOS and Chrome/Android; local token checks cannot replace those device tests.

## Deferred decisions

No photography was added or copied from benchmark brands. No new font or asset dependency was introduced. Sticker Lab commercial content and universal checkout states remain gated on approved V1.1 rules and server-side order architecture.
