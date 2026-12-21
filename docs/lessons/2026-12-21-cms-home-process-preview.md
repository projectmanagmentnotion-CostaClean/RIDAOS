# Retrospective — Phase 13C Home process preview

## What changed

The Home process zone now reads its heading and eyebrow from the existing local CMS draft. The process-step content and behavior remain application-owned.

## Evidence

The full project suite passed 217/217; lint, TypeScript/Vite build and `git diff --check` passed. No remote service or Production setting changed. This source update is committed locally and awaits a protected Preview deployment.

## Learning

No framework-wide lesson is proposed. A zone should expose the same editorial scope to the editor and public preview, while keeping unrelated behavioral content application-owned.

## Follow-up

Deploy to the existing protected Preview and verify after authenticated browser access is available. Keep browser-local drafts distinct from shared CMS publication and DDF 1.1.0 until reviewed.
