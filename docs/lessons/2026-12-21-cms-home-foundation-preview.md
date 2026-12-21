# Retrospective — Phase 13C Home foundation preview

## What changed

Home foundation panel copy, CTA labels, and quick-link labels now read from the existing browser-local CMS draft. Route keys remain application-owned.

## Evidence

The full project suite passed 220/220; lint, TypeScript/Vite build and `git diff --check` passed. No remote service or Production setting changed. This source update is committed locally and awaits protected Preview deployment.

## Learning

No framework-wide lesson is proposed. When a draft can edit link labels, consumers should match labels to known route keys and never take destinations from draft text.

## Follow-up

Deploy to the existing protected Preview and verify after authenticated browser access is available. Keep browser-local drafts distinct from shared CMS publication and DDF 1.1.0 until reviewed.
