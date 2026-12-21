# Retrospective — Phase 13C Home metrics preview

## What changed

An initial preview helper was added to `MetricsSection`, but a later runtime audit confirmed that the compact current Home does not mount this legacy component. The helper and CMS registration were removed, so this work did not deliver an active Home feature.

## Evidence

The earlier helper tests and build passed, but they verified a pure function and an unused component. Later rendered Home inspection showed only hero, services and the inline process block. The correction removes the unused code/zone; corrected-source verification passed 215/215 tests, lint, TypeScript/Vite build and diff check. No remote service or Production setting changed.

## Learning

No framework-wide lesson is proposed. A component-level unit test does not prove a CMS field appears in the live route; verify the route-to-component tree before claiming delivery.

## Follow-up

Keep the inactive metrics zone out of the editor until the product owner chooses to mount that section in the compact Home design.
