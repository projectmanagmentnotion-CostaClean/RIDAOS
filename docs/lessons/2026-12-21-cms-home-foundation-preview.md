# Retrospective — Phase 13C Home foundation preview

## What changed

Home foundation panel copy, CTA labels, and quick-link labels now read from the existing browser-local CMS draft. Route keys remain application-owned.

## Evidence

The full project suite passed 220/220; lint, TypeScript/Vite build and `git diff --check` passed. Commit `a140250` was deployed to the existing protected Preview (`dpl_224qrG6pcm35nfCbXknHhv7pJNxt`), and authenticated `vercel curl` returned the compiled app shell. No remote service or Production setting changed. Rendered-browser review remains pending.

## Learning

No framework-wide lesson is proposed. When a draft can edit link labels, consumers should match labels to known route keys and never take destinations from draft text.

## Follow-up

Verify the foundation panel after authenticated browser access is available. Keep browser-local drafts distinct from shared CMS publication and DDF 1.1.0 until reviewed.
