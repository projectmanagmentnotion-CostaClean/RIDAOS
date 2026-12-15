# Decision and open-question log

## Phase 11B — originales autorizados

El propietario autorizó los doce diseños originales sin parches y sus datos comerciales visibles para la Preview privada. La biblioteca conceptual queda separada de las combinaciones del configurador. La autorización no abarca el lanzamiento público. Véase el [checkpoint](phase-11b-checkpoint.md).

La [Preview de Phase 11B](https://ridaos-lh2gq91mo-projectmanagmentnotion-costacleans-projects.vercel.app/) figura READY con protección de autenticación en Vercel. Incluye conceptos genéricos y excluye las doce referencias privadas. La revisión automotriz permanece local hasta aprobar derechos y privacidad.

## Phase 11B · Reutilización automotriz

La revisión privada normaliza escala y base mediante escalado uniforme del contorno alfa. La comparación con el original y las decisiones visuales se exportan localmente. Esta normalización no acredita derechos ni equivalencia de cámara.

Se decidió conservar los doce PNG existentes fuera del bundle y habilitar un showroom de revisión local con máscaras. Los diseños conservan derechos pendientes. Las 16 combinaciones del configurador siguen independientes porque las imágenes de marcas distintas carecen de cámara y geometría equivalentes.

Las variantes WebP de 480 y 768 px derivan de los conceptos genéricos existentes. Se seleccionan mediante `srcset` y conservan la versión de 1600 px como alternativa. Los recursos privados permanecen locales.

El estudio de luminosos alterna dos tratamientos de una misma base conceptual. La simulación diurna requiere revisión visual.

Los estudios S, M y L reutilizan una base por talla con máscaras de cobertura. XL conserva el SVG por falta de una base fotográfica equivalente. Estas vistas son conceptuales y mantienen el aviso al usuario.

## Recorded decisions

| ID | Decision | Evidence/rationale | Status |
| --- | --- | --- | --- |
| D-01 | Base the design branch on feat/dti-performance-lab-v1-6 at 4abac2b | Current remote-tracking head contains the latest named DTI Performance Lab checkpoint and is the branch currently under active work; current main is an earlier checkpoint | Recorded |
| D-02 | Preserve separate DTI-only publication and complete catalog | src/config/publicationPolicy.mjs defines a fail-closed DTI-only mode and full catalog routes | Invariant |
| D-03 | Use versioned role guides and skills as persistent repo-level fallback | No native persistent custom-agent profile mechanism found in the current repo/app setup; three role briefs and .agents/skills/ are portable artifacts | Implemented in docs |
| D-04 | Generate and review original Stage A concepts in a separate Stitch project; keep Figma gated on owner approval | The owner authorized actual Stitch generation for Phase 02A. Six main screens are generated and reviewed; see [Phase 02A review](phase-02a-stitch-review.md) | Completed; direction approval recorded in D-08 |
| D-05 | Do not claim production Supabase/live Stripe readiness | Supabase source contains placeholder/unimplemented methods; runtime defaults payment disabled and DTI payment UI indicates test key | Preserve current state |
| D-06 | Keep RIDAOS DTI PERFORMANCE LAB V1.6 untouched and create an independent private Stage A project | Stitch project `16383278581809718716` is titled “RIDAOS CINEMATIC COMMERCE — Master Design” and has restricted/private visibility | Completed |
| D-07 | Evaluate six main concepts; hide the redundant first A mobile variant without deleting it | Stitch canvas contains A/B/C desktop artboards at 1440 px and mobile artboards at 390 px; A mobile `4103…` is selected for review and `0aa7…` is hidden | Completed |
| D-08 | Owner selected Concept A — Industrial Cinema for Phase 02B | Explicit owner delegation recorded in the active task; selection is not evidence of conversion lift | Approved direction |
| D-09 | Treat post-generation copy/image edits as unpersisted until the saved canvas and screen assets verify them | Bulk edit timed out after 300 seconds; follow-up still showed unsupported DTI copy. The edit is not counted as applied | Open; correct and verify saved resources |
| D-10 | Preserve 22 desktop/mobile page families in the private Stitch canvas and keep B/C as references | Project 16383278581809718716 contains 44 selected screens and historical concept boards | Completed; see Phase 02B handoff |
| D-11 | Keep Figma gated until critical copy, official logo, responsive defects and visual acceptance are resolved | Phase 03 integrated the owner SVGs and corrected CTA clipping, but complete per-frame screenshot review remains pending because the Figma Starter capture quota was reached | Partially resolved; see Phase 03 handoff |
| D-12 | Use the approved Industrial Cinema direction to create an editable Figma master from the existing 44 Stitch screen concepts | Owner instruction authorized moving into Figma without generating more general Stitch proposals | Completed; 44 native frames created |
| D-13 | Group the 12 requested design areas as sections across three Figma pages | Figma Starter plan has a three-page limit; no upgrade was made | Completed |
| D-14 | Use the owner's original white/black logo SVG variants without redraw or deformation | Both SVGs share geometry and source-brand colors; white is used on dark surfaces, black on light surfaces | Completed in Figma; application CSS mapping pending |
| D-15 | Keep payment, authentication, contact submission, and quote submission as disconnected prototype states | Phase 03 is design-only; no live payment, customer-data, or remote-service changes were authorized | Preserve until separately implemented and reviewed |
| D-16 | Keep the vehicle selector unselected until the customer chooses both dimensions | Phase 04 reset the arbitrary M/Partial selected state on desktop and mobile; the selectors remain separate, explicit inputs | Applied in Figma; rendered visual recheck pending |
| D-17 | Map all 16 van size/coverage combinations while keeping imagery as placeholders until authorized templates arrive | Figma frame `39:750` contains the 4×4 asset map; no generated/stock image is presented as Ridaos work | Applied in Figma; real assets and installer terminology pending |
| D-18 | Use motion only to explain material, comparison, or state; content and primary actions are present without it | Phase 04 defines 16 page-family storyboards, CSS/GSAP use, existing Lenis constraints, reduced-motion stills, and fallbacks | Design specification ready; no code implementation or browser acceptance |
| D-19 | Keep the 44-screen visual gate open until each frame is actually rendered and inspected | Structural checks are complete, but screenshot quota is exhausted and the permitted export path could not display its output | Open; see [Phase 04 visual QA report](phase-04-visual-qa-report.md) |
| D-20 | Use the owner-confirmed business channels, address, appointment policy, hours and quote conditions across the site | Owner confirmation in the active closeout request: tiendaridaosprint@gmail.com; +34 625 660 343 / WhatsApp; Carrer d’Aragó 423, 08013 Barcelona; pickup and attention by appointment; 09:30–18:30 with no weekdays implied; graphic design for every service at 35 €/h + VAT after a quote and acceptance; vehicle lettering, wrapping and PPF quote-only; installation and travel depend on project | Implemented locally; DTI-only remains active |

## Decisions requiring owner input

| ID | Question | Why it matters | Needed before |
| --- | --- | --- | --- |
| Q-02 | Confirm exact vehicle models, wrap/PPF coverage zones, materials, technical claims and business-sign specifications | Avoid invented service scope and visuals; quote-only status and project-based installation/travel are confirmed | Before replacing clearly labeled concepts with technical/real visuals |
| Q-03 | Supply/licence real image sets, especially the 16 van size/coverage combinations | Required for credible selectors and real project examples | Figma asset placement/implementation |
| Q-04 | Provide authorized Google review source/access and allowed display method | No authorized free source was verified; scraping is prohibited by brief | Contact/review component |
| Q-05 | Resolved: graphic design is available across services at 35 €/h + VAT, subject to a quote and prior acceptance | Owner confirmation in the active closeout request | Resolved; implemented locally |
| Q-06 | Resolved: owner selected Concept A — Industrial Cinema | Selection explicitly delegated by owner | Resolved |
| Q-07 | Confirm exact garment/finish availability and technical scope for vehicle, PPF, and business-sign work | Avoid unsupported specifications and claims | Before replacing clearly labeled concepts or technical copy |
| Q-08 | Resolved in part: quote-only services remain without public prices under the owner-confirmed commercial policy. Still provide the approved legal documents/version and the privacy notice applicable to server-side quote intake; confirm only any remaining non-DTI technical scope/terms before publishing them. | Owner confirmation; do not restore legacy neon ranges or invent legal/service terms | Before enabling server-side quote intake or publishing unconfirmed non-DTI specifications |

## Unverified items

- Administrative route authorization was not audited; registered paths are not proof of access control.
- Owner supplied the address, appointment-only pickup/attention policy, and 09:30–18:30 hours; weekdays remain unspecified. The approved legal document/version is not present in the targeted local/cloud locations checked for this continuation.
- No review API or authorized source was connected during this audit.
- No current field performance baseline or complete cross-site browser QA certification exists.
# Phase 11 — Decisiones visuales

- Conservar la identidad Industrial Cinema y diferenciar las composiciones por servicio.
- Mantener ilustraciones y fotografías conceptuales identificadas hasta recibir aprobación de publicación.
- Limitar la limpieza de GSAP a las propiedades animadas y mantener el catálogo completo en Preview.
- Conservar DTI-only en Production. Véase el [checkpoint](phase-11-checkpoint.md).\n


## Phase 11B — alcance confirmado

El propietario confirmó el uso de los doce diseños en Preview privada protegida. Las correcciones de privacidad requieren revisión individual. La exportación identifica la revisión mediante SHA-256. Véase el [checkpoint](phase-11b-checkpoint.md).
