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
- Source commit `32f9c11e22a3213de407b496244abcf3ea5fef01` was deployed to protected Preview `dpl_8oCJz5iY5Uam8Qpxn8iw7BB2m9K3`, READY with `productionUrl=null`; the stable protected alias was updated to that deployment. Authenticated browser round-trip on the stable alias verified the synthetic DTI title/description and unchanged route, and distinct Cards/Flyers titles with shared Papelería description. The local category document was reset and local preview deactivated; zero overrides remained. A narrow viewport screenshot was reviewed, but this is not full responsive acceptance.
- Deployment archive dry-run excluded `.env.local`, `.git`, tests, browser profiles and the QA Brevo probe. No Vercel environment variable or Production setting changed.

## Aprendizaje y transferibilidad

An editorial field can be considered connected only when a live, mounted public component consumes it. When one category feeds multiple distinct cards, shared copy and individual titles need separate projection rules. The unit test covers that boundary; this remains a project-specific integration lesson and does not justify a Digital Development Framework change.

## Riesgos / trabajo pendiente

Shared CMS persistence and publication are still out of scope for this local browser-storage draft adapter. Full responsive/accessibility acceptance and existing Phase 13 security, ecommerce, customer-area and release gates remain open.

## Propuesta al estándar maestro

No change proposed. The existing standards already require source-to-runtime alignment and evidence for claims of completion.
