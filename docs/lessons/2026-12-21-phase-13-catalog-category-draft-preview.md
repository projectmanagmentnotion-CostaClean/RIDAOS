# Retrospectiva — Phase 13 catalog category draft preview

## Contexto

The CMS already exposed editable catalog category labels and descriptions in its browser-local draft document. The public catalog family cards continued to read only their static definitions, so these category drafts had no visible storefront target.

## Problema y causa

The catalog preview adapter applied product draft text but did not project category drafts into catalog families. Papelería maps to two distinct family cards, which makes applying its shared label as both titles incorrect.

## Resolución

Added an explicit category-to-family mapping and a small adapter that applies only non-empty category label/description text. A category label changes a title only when its category maps to one family. Shared categories update descriptions while retaining each family title. Routes and other commercial fields stay sourced from the application.

## Evidencia

- Added focused tests for unique mapping, shared category title preservation, route and field preservation, malformed data, and missing drafts.
- `npm test`: 236/236 PASS; lint PASS; TypeScript/Vite build PASS (1,959 modules); `git diff --check` PASS.
- Rendered review was attempted against the compiled local Preview at port 5188, but the integrated browser and local HTTP request could not reach it. No visual acceptance is claimed; deployment and rendered verification remain pending.

## Aprendizaje y transferibilidad

An editorial field can be considered connected only when a live, mounted public component consumes it. When one category feeds multiple distinct cards, shared copy and individual titles need separate projection rules. The unit test covers that boundary; this remains a project-specific integration lesson and does not justify a Digital Development Framework change.

## Riesgos / trabajo pendiente

The live rendered category round-trip and protected Preview deployment remain unverified. Shared CMS persistence and publication are still out of scope for this local browser-storage draft adapter. Existing Phase 13 security, ecommerce, customer-area and release gates remain open.

## Propuesta al estándar maestro

No change proposed. The existing standards already require source-to-runtime alignment and evidence for claims of completion.
