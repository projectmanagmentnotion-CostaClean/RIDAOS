# Retrospective — Phase 13C Home process preview

## What changed

The Home process zone now reads its heading and eyebrow from the existing local CMS draft. The process-step content and behavior remain application-owned.

## Evidence

The full project suite passed 217/217; lint, TypeScript/Vite build and `git diff --check` passed. Commit `3a2371e` was deployed to the existing protected Preview (`dpl_2tZA5o8Fm1Tre2Z1kF87EyiS7Wwe`), and authenticated `vercel curl` returned the compiled app shell. No remote service or Production setting changed. Rendered-browser review remains pending.

## Learning

No framework-wide lesson is proposed. A zone should expose the same editorial scope to the editor and public preview, while keeping unrelated behavioral content application-owned.

## Follow-up

Verify the process heading after authenticated browser access is available. Keep browser-local drafts distinct from shared CMS publication and DDF 1.1.0 until reviewed.
