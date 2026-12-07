# Decision and open-question log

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

## Decisions requiring owner input

| ID | Question | Why it matters | Needed before |
| --- | --- | --- | --- |
| Q-01 | Confirm official phone/email/WhatsApp and hours; confirm whether Aragó 423 remains pickup-only | Avoid incorrect directions or customer-visit claims | Open; Aragó 423 is represented only as pickup |
| Q-02 | Confirm vehicle, wrap, PPF and business-sign services/specifications that Ridaos offers | Avoid invented service scope and visuals | Relevant Stitch concepts |
| Q-03 | Supply/licence real image sets, especially the 16 van size/coverage combinations | Required for credible selectors and real project examples | Figma asset placement/implementation |
| Q-04 | Provide authorized Google review source/access and allowed display method | No authorized free source was verified; scraping is prohibited by brief | Contact/review component |
| Q-05 | Clarify graphic design billing and approval interaction around €35/hour + VAT | Ensure scope/quote precedes charge and production | Product/quote Figma prototypes |
| Q-06 | Resolved: owner selected Concept A — Industrial Cinema | Selection explicitly delegated by owner | Resolved |
| Q-07 | Confirm approved vehicle/service scope, garment/finish availability, contact channel and review source | Required to close asset/content blockers without inventing claims; owner SVG variants are now integrated in Figma | Partially resolved; remaining items open |
| Q-08 | Confirm or reject the legacy €300–€600 neon range and whether the shared payment/legal notices apply to each non-DTI quote service | The QA render exposed these values as customer-facing terms without an approval record | Open; neon range and generic payment notices are hidden on the local neon quote page pending confirmation |

## Unverified items

- Administrative route authorization was not audited; registered paths are not proof of access control.
- Location was supplied as pickup information, not independently verified as a staffed commercial address.
- No review API or authorized source was connected during this audit.
- No current field performance baseline or complete cross-site browser QA certification exists.
