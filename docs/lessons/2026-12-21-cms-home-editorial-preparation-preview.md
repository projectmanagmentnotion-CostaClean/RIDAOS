# Retrospective — Phase 13C Home editorial and preparation previews

## What changed

An initial preview implementation targeted older editorial and preparation components, but the current compact Home does not mount them. Their helper and zone registrations were removed; these changes did not produce visible Home fields.

## Evidence

The historical resolver tests and archive deployments succeeded, and Chrome later rendered the actual compact Home at 512×925 without console errors. That browser check showed the mounted hero, services and inline process block, not the older editorial/preparation components. The corrective source removes their inactive code and zones; corrected-source verification passed 215/215 tests, lint, TypeScript/Vite build and diff check. No CMS drafts, remote services, or Production settings changed.

## Learning

No framework-wide lesson is proposed. Before adding CMS controls, identify the active route tree and test the rendered consuming page; a pure resolver test alone cannot establish feature delivery.

## Follow-up

Keep these zones out of the editor until the sections are intentionally restored to the compact Home design.
